// SPDX-License-Identifier: GPL-3.0-only
// Copyright (C) 2026 The SquallRock
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { extract, xmlTree } = require('./tools/read');
const { pack } = require('./tools/pack');
const { versions, editions, author } = require('./project.json');
const refs = require('./src/core/game.json');
const liteOnly = process.argv.includes('--lite');
const addon = liteOnly ? null : require('./src/plus');
const colors = addon?.colors ?? {};
const junk = require('./src/core/junk.json');
const hash = data => createHash('sha256').update(data).digest('hex');
const read = file => fs.readFileSync(path.join(__dirname, 'src', file), 'utf8');
const packagePath = process.argv.slice(2).find(arg => !arg.startsWith('--')) || process.env.BG3_GAME_PAK ||
  path.resolve(__dirname, 'Game.pak');
const output = path.join(__dirname, 'dist');
const { stage, publish } = require('./tools/output');

function encodeVersion(text) {
  const values = text.split('.').map(BigInt);
  assert.equal(values.length, 4);
  return values.reduce((v, n, i) => {
    const bits = [9n, 8n, 16n, 31n][i];
    assert(n >= 0n && n < (1n << bits));
    return (v << bits) | n;
  }, 0n).toString();
}

// Never apply offsets to a different revision of the game UI.
function loadGame(file) {
  const pages = extract(file, Object.values(refs).map(ref => ref.file));
  const result = {};
  for (const [id, ref] of Object.entries(refs)) {
    const page = pages.get(ref.file)?.xml;
    assert(page && hash(page) === ref.sha256, 'Review game UI changes in ' + ref.file);
    result[id] = page;
  }
  return result;
}

const game = loadGame(packagePath);
assert.equal(new Set(junk).size, junk.length);
assert(junk.length && junk.every(icon => /^[\w.-]+$/.test(icon)));
assert(Object.values(colors).every(color => /^#[A-F0-9]{6}$/i.test(color)));
assert.notEqual(editions.Lite, editions.Plus);

function render(name, plus, args = {}, parents = []) {
  assert(!parents.includes(name), 'Circular include: ' + name);
  const nested = (file, params = args) => render(file, plus, params, [...parents, name]);
  const dir = name.split('/')[0];
  const template = read(name + '.xaml.in');
  const text = template.replace(/@@(\w+):([\w:]+)@@/g, (_, type, key) => {
    if (type === 'core') return nested('core/' + key);
    if (type === 'layout') {
      const extension = plus && addon.layouts[key];
      return nested(extension || 'core/' + key + 'Layout');
    }
    if (type === 'card' && plus) return addon.card(key, nested);
    if (type === 'arg') {
      assert(Object.hasOwn(args, key), 'Missing parameter ' + key + ' in ' + name);
      return args[key];
    }
    if (type === 'game') {
      const [id, start, size] = key.split(':');
      const part = game[id].slice(+start, +start + +size);
      assert.equal(part.length, +size);
      return part;
    }
    if (type === 'include' || type === 'indent') {
      const part = nested(dir + '/' + key);
      return type === 'indent' ? part.replaceAll('\n', '\n  ') : part;
    }
    if (type === 'junk') {
      assert(plus || key === 'hide', 'Lite cannot import Plus rules');
      const rule = read((key === 'hide' ? 'core/' : 'plus/') + 'rule-' + key + '.in');
      // Small bottles A/B/E share their icon with rare blood elixirs.
      return junk.map(icon => {
        const trigger = rule.replace('@@icon@@', icon);
        if (icon !== 'Items_CONS_Drink_Bottle_Small_A') return trigger;
        const source = key === 'world' ? 'Item' : 'Object';
        const setter = trigger.match(/<Setter [^>]+\/>/)[0];
        return '<MultiDataTrigger><MultiDataTrigger.Conditions>' +
          '<Condition Binding="{Binding ' + source + '.IconName}" Value="' + icon + '"/>' +
          '<Condition Binding="{Binding ' + source + '.Rarity, FallbackValue=Rare}" Value="Common"/>' +
          '</MultiDataTrigger.Conditions>' + setter + '</MultiDataTrigger>';
      }).join('\n');
    }
    if (type === 'color') return _;
    throw Error('Unknown template token ' + _);
  });
  return text.replace(/@@color:(\w+)@@/g, (token, key) => colors[key] ?? token);
}

function metadata(edition, folder) {
  const plus = edition === 'Plus';
  const fields = {
    Name: 'Better Looting UI ' + edition + (plus ? ' - Loot Preview and Tooltips' : ' - Empty Containers'),
    Description: 'See which containers are empty or hold only filtered junk before opening them. ' +
      (plus ? 'Preview loot and see color-coded labels with icons. ' : 'Keeps standard world labels. ') +
      'Use Lite or Plus, never both.',
    Author: author, UUID: editions[edition], Folder: folder, Version64: encodeVersion(versions[edition])
  };
  return read('core/meta.lsx.in').replace(/@@(\w+)@@/g, (_, key) =>
    fields[key].replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;'));
}

function build(edition) {
  const folder = 'BetterLootingUI' + edition + '_' + editions[edition];
  const prefix = 'Mods/' + folder + '/';
  const plus = edition === 'Plus';
  const files = new Map([['meta.lsx', metadata(edition, folder)]]);
  // Keep the original archive order. Extensions may add files, never shadow core paths.
  function add(file, dir) {
    const target = 'GUI/' + file + '.xaml';
    assert(!files.has(target), 'Duplicate page: ' + target);
    files.set(target, render(dir + '/' + path.basename(file), plus));
  }
  for (const file of ['Library/Lib_Controller', 'Library/Lib_Keyboard', 'Pages/ASLSNative'])
    add(file, 'core');
  if (plus) for (const file of addon.pages) add(file, 'plus');
  add('Resources/Resources', 'core');
  add('StateMachines/Controller', 'core');
  if (plus) for (const file of addon.states) add(file, 'plus');

  for (const [file, xml] of files) {
    assert.equal(xmlTree(xml).children.length, 1, file);
    assert(!/@@|BLUIMatch|BLUIProbe|IUI_CursorText|PlayerHUD|ecd483f4/.test(xml), file);
    if (!plus) assert(!/ASLSPreview|ASLSWorld|PlayerWorldContext/.test(xml), file);
    if (file.includes('Library/')) {
      assert.equal(xml.split('x:Name="BLUIReplacement"').length, 2);
      assert(xml.includes('ElementName=ReadContextName2') && xml.includes('Value="CursorText"'));
    }
    for (const [, ref] of xml.matchAll(/StateWidget Filename="([^/][^"]*)"/g))
      assert(files.has('GUI/Pages/' + ref), ref);
  }
  const entries = [...files].map(([file, xml]) => ({ name: prefix + file, data: Buffer.from(xml) }));
  const dir = stage(output, edition);
  const target = path.join(dir, folder + '.pak');
  pack(entries, target, 30);
  const check = extract(target, entries.map(e => e.name));
  for (const [file, xml] of files) assert.equal(check.get(prefix + file)?.xml, xml, file);
  const digest = hash(fs.readFileSync(target));
  console.log(edition, versions[edition], digest);
  return { edition, dir, target, files, digest };
}

fs.mkdirSync(output, { recursive: true });
const builds = (liteOnly ? ['Lite'] : ['Lite', 'Plus']).map(build);
if (process.argv.includes('--verify')) {
  for (const { edition, digest } of builds) {
    const version = versions[edition];
    const expected = require('./tests/' + version + '.json')[edition];
    assert.equal(digest, expected, edition + ' ' + version + ' package hash mismatch');
  }
}
publish(output, builds);
