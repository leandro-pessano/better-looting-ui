# Better Looting UI — modular source

Run with Node.js 22 from the repository root. Supply the original Game.pak or set BG3_GAME_PAK.

    node build.js "F:\path\to\Game.pak" --verify
    node build.js "F:\path\to\Game.pak" --lite --verify

The default build creates both packages in dist. The Lite build works without src/plus.
Reference hashes in tests are for Lite 1.1.0.0 and Plus 1.2.0.1. Preserve template
line endings and archive order for byte-identical builds.

## Release files

Run the verified build from the repository root. If Game.pak is already there, use
`node build.js --verify`. The generated dist directory stays local. A pull updates the
sources only. Rebuild after pulling and keep personal files outside dist.

| Destination | Lite | Plus |
| --- | --- | --- |
| Toolkit project | dist/Lite/GUI | dist/Plus/GUI |
| GitHub release | the .pak in dist/Lite | the .pak in dist/Plus |
| Nexus | dist/Lite/BetterLootingUI-Lite.zip | dist/Plus/BetterLootingUI-Plus.zip |

Close the Toolkit and back up the project. Replace only the matching GUI folder.
Keep the existing meta.lsx, UUID and PublishHandle. Before publishing, run the
matching read-only check against the project folder containing meta.lsx.

    node tools/check-toolkit.js Lite "path/to/Lite-project"
    node tools/check-toolkit.js Plus "path/to/Plus-project"

Check the version in the Toolkit separately. The check compares the project UUID
and every XAML against the verified package. It does not publish or edit files.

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
