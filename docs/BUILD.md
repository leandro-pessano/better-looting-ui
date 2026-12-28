# Better Looting UI — modular source

Run with Node.js 22 from the repository root. Supply the original Game.pak or set BG3_GAME_PAK.

    node build.js "F:\path\to\Game.pak" --verify
    node build.js "F:\path\to\Game.pak" --lite --verify

The default build creates both packages in dist. The Lite build works without src/plus.
Reference hashes in tests are for Lite 1.0.0.56 and Plus 1.1.0.14. Preserve template
line endings and archive order for byte-identical builds.

## Editing the UI

- src/core owns empty detection, junk rules, controller and keyboard libraries,
  Active Search and state fragments. Edit junk.json only here.
- src/plus/index.js registers extra pages and layouts. Shared pages have two
  explicit layout slots after search and state. BG3 needs whole XAML files,
  so the build composes these pages before packaging. The core layouts keep
  the original game UI. Plus supplies the preview and world widget integration.
- include resolves a sibling template. core imports a shared component.
  arg reads a card parameter. The build rejects duplicate output paths.
- card combines the inventory merger, heading and rows. The heading includes
  gold and inventory. World labels use inventory and rows without a heading.
  Change display limits in src/plus/index.js. Gold formulas remain independent
  of the visible row count.
- A game token selects a substring of the verified game UI using JS
  string indices. Check the source revision before changing any offsets.
