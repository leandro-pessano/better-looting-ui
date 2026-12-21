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
const refs = require('./src/game.json');
const colors = require('./src/colors.json');
const junk = require('./src/junk.json');
const hash = data => createHash('sha256').update(data).digest('hex');
const read = file => fs.readFileSync(path.join(__dirname, 'src', file), 'utf8');
const packagePath = process.argv.slice(2).find(arg => !arg.startsWith('--')) || process.env.BG3_GAME_PAK ||
  path.resolve(__dirname, '../work/Game.pak');
const output = path.join(__dirname, 'dist');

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

function render(name, parents = []) {
  assert(!parents.includes(name), 'Circular include: ' + name);
  const template = read(name + '.xaml.in');
  const text = template.replace(/@@(\w+):([\w:]+)@@/g, (_, type, key) => {
    if (type === 'game') {
      const [id, start, size] = key.split(':');
      const part = game[id].slice(+start, +start + +size);
      assert.equal(part.length, +size);
      return part;
    }
    if (type === 'include' || type === 'indent') {
      const part = render(key, [...parents, name]);
      return type === 'indent' ? part.replaceAll('\n', '\n  ') : part;
    }
    if (type === 'junk') {
      const rule = read('rule-' + key + '.in');
      return junk.map(icon => rule.replace('@@icon@@', icon)).join('\n');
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
  return read('meta.lsx.in').replace(/@@(\w+)@@/g, (_, key) =>
    fields[key].replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;'));
}

function build(edition) {
  const folder = 'BetterLootingUI' + edition + '_' + editions[edition];
  const prefix = 'Mods/' + folder + '/';
  const plus = edition === 'Plus';
  const files = new Map([['meta.lsx', metadata(edition, folder)]]);
  const page = (file, template = path.basename(file)) =>
    files.set('GUI/' + file + '.xaml', render(template));
  page('Library/Lib_Controller');
  page('Library/Lib_Keyboard');
  page('Pages/ASLSNative', 'ASLSNative' + edition);
  if (plus) {
    page('Pages/ASLSWorldController');
    page('Pages/ASLSWorldKeyboard');
  }
  page('Resources/Resources');
  page('StateMachines/Controller', 'Controller' + edition);
  if (plus) page('StateMachines/Keyboard');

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
  const target = path.join(output, folder + '.pak');
  pack(entries, target, 30);
  const check = extract(target, entries.map(e => e.name));
  for (const [file, xml] of files) assert.equal(check.get(prefix + file)?.xml, xml, file);
  const digest = hash(fs.readFileSync(target));
  console.log(edition, versions[edition], digest);
  return digest;
}

fs.mkdirSync(output, { recursive: true });
const built = Object.fromEntries(Object.keys(editions).map(key => [key, build(key)]));
if (process.argv.includes('--verify')) {
  for (const [edition, digest] of Object.entries(built)) {
    const version = versions[edition];
    const expected = require('./tests/' + version + '.json')[edition];
    assert.equal(digest, expected, edition + ' ' + version + ' package hash mismatch');
  }
  console.log('Both archives match the reference builds.');
}

