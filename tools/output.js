// SPDX-License-Identifier: GPL-3.0-only
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { crc32, deflateRawSync, inflateRawSync } = require('node:zlib');

// Single ASCII filename at the ZIP root. Fixed DOS date keeps builds reproducible.
function zipPackage(target, dest) {
  const name = Buffer.from(path.basename(target));
  const data = fs.readFileSync(target);
  const compressed = deflateRawSync(data);
  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50);
  header.writeUInt16LE(20, 4);
  header.writeUInt16LE(8, 8);
  header.writeUInt16LE(33, 12);
  header.writeUInt32LE(crc32(data), 14);
  header.writeUInt32LE(compressed.length, 18);
  header.writeUInt32LE(data.length, 22);
  header.writeUInt16LE(name.length, 26);
  const central = Buffer.alloc(46);
  central.writeUInt32LE(0x02014b50);
  central.writeUInt16LE(20, 4);
  header.copy(central, 6, 4);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + name.length, 12);
  const offset = header.length + name.length;
  end.writeUInt32LE(offset + compressed.length, 16);
  fs.writeFileSync(dest, Buffer.concat([header, name, compressed, central, name, end]));
  assert(inflateRawSync(fs.readFileSync(dest).subarray(offset, offset + compressed.length)).equals(data));
}

function stage(output, edition) {
  assert(['Lite', 'Plus'].includes(edition));
  const dir = fs.mkdtempSync(path.join(output, '.' + edition + '-'));
  process.on('exit', () => {
    if (fs.existsSync(dir)) fs.rmSync(dir, { recursive: true });
  });
  return dir;
}

function prepare({ edition, dir, target, files }) {
  const gui = [...files].filter(([name]) => name.startsWith('GUI/'));
  const plus = edition === 'Plus';
  assert.equal(gui.length, plus ? 8 : 5);
  assert.equal(files.get('GUI/StateMachines/Controller.xaml').includes('ASLSWorldController.xaml'), plus);
  for (const [name, xml] of gui) {
    if (name.startsWith('GUI/Pages/')) {
      assert.equal(xml.includes('Object.Gold'), plus, name + ' gold bindings');
      assert.equal(xml.includes('ASLSPreviewSlot'), plus, name + ' preview');
    }
    const dest = path.join(dir, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, xml);
    assert.equal(fs.readFileSync(dest, 'utf8'), xml);
  }
  zipPackage(target, path.join(dir, 'BetterLootingUI-' + edition + '.zip'));
}

function publish(output, builds) {
  builds.forEach(prepare);
  const changed = [];
  try {
    for (const { edition, dir } of builds) {
      const current = path.join(output, edition);
      const old = path.join(output, '.' + edition + '-previous');
      assert(!fs.existsSync(old), 'Inspect previous build before continuing');
      const exists = fs.existsSync(current);
      if (exists) {
        assert(!fs.lstatSync(current).isSymbolicLink());
        const list = root => fs.readdirSync(root, { recursive: true }).sort();
        assert.deepEqual(list(current), list(dir), 'Unexpected files in ' + current);
        for (const item of list(current)) assert(!fs.lstatSync(path.join(current, item)).isSymbolicLink());
        fs.renameSync(current, old);
      }
      changed.push({ current, old, dir, exists });
      fs.renameSync(dir, current);
    }
  } catch (error) {
    for (const { current, old, dir, exists } of changed.reverse()) {
      if (fs.existsSync(current)) fs.renameSync(current, dir);
      if (exists) fs.renameSync(old, current);
    }
    throw error;
  }
  for (const { old, exists, current } of changed) {
    if (exists) fs.rmSync(old, { recursive: true });
    console.log('Verified GUI, package and ZIP in ' + current);
  }
}
module.exports = { stage, publish };
