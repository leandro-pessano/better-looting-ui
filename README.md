
<h1><img src="docs/artwork/logo.png" width="56" align="absmiddle" alt=""> Better Looting UI</h1>

*Spend more time exploring and less time opening empty barrels.*

<p align="center">
  <a href="https://mod.io/g/baldursgate3/m/better-looting-ui-lite-empty-containers"><img src="docs/artwork/lite.png" width="48%" alt="Better Looting UI Lite on mod.io"></a>
  <a href="https://mod.io/g/baldursgate3/m/better-looting-ui-plus-loot-preview-tooltips"><img src="docs/artwork/plus.png" width="48%" alt="Better Looting UI Plus on mod.io"></a>
</p>

Better Looting UI marks empty containers in Baldur's Gate 3 before you open them. With Plus, you can also preview what's inside.

Both editions work on crates and barrels that the game normally skips when highlighting nearby objects. Just target them directly.

**Install only one edition.** [Compare editions](#two-editions-one-better-looting-experience) · [Install on Windows](#install-on-windows) · [GitHub Releases](https://github.com/leandro-pessano/better-looting-ui/releases)

<p align="center">
  <a href="https://github.com/leandro-pessano/better-looting-ui/releases/download/v1.0.0.50/BetterLootingUILite_f3b329c6-2139-4c70-961c-73ead65b7853.pak"><strong>Download Lite 1.0.0.50 (.pak)</strong></a> &nbsp; | &nbsp;
  <a href="https://github.com/leandro-pessano/better-looting-ui/releases/download/v1.1.0.1/BetterLootingUIPlus_cc2fd4ca-d92f-49fc-8da8-365363bfe62e.pak"><strong>Download Plus 1.1.0.1 (.pak)</strong></a>
</p>

> **Pending GitHub release** · [Lite 1.1.0.0 and Plus 1.2.0.1](CHANGELOG.md) expand the junk filter. Plus also shows the gold value of a container’s contents. The screenshots below include the new previews. The download links still point to the published versions.

## Better Looting UI Lite

*Tired of opening empty barrels? Find out whether a container is empty before you open it.*

Lite shows the **(Empty)** indicator on hover, in the controller's interaction prompt and in Active Search.

### Features

- **Mouse & keyboard** — Identify empty containers simply by hovering over them.
- **Controller** — See whether a container is empty directly in the interaction prompt.
- **Active Search** — Hold A on an Xbox controller to check several containers at once.
- **Junk filtering** — Identify containers holding only selected clutter.
- **Vanilla-friendly** — Lite preserves the original world labels.

<table width="100%">
  <thead>
    <tr>
      <th width="50%">Controller</th>
      <th width="50%">Mouse &amp; keyboard</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td width="50%"><img src="docs/screenshots/01-controller-empty.png" width="100%" alt="Open (Empty) beside a wooden barrel"></td>
      <td width="50%"><img src="docs/screenshots/02-mouse-empty.png" width="100%" alt="A wooden barrel marked (Empty) on mouse hover"></td>
    </tr>
  </tbody>
</table>

<details>
<summary>See empty containers in Active Search</summary>

![Active Search results with two containers marked (Empty)](docs/screenshots/07-active-search-lite.png)

</details>

[Get Better Looting UI Lite on mod.io →](https://mod.io/g/baldursgate3/m/better-looting-ui-lite-empty-containers)

## Better Looting UI Plus

*Is that barrel worth opening? Check what's inside before you stop to loot it.*

Plus includes all Lite features and adds loot previews, inventory icons and color-coded world labels.

### Additional features

- **Loot previews** — Hold Left Alt or R3 to preview the contents of nearby containers.
- **Locked containers** — Loot previews stay hidden until you unlock the container.
- **Active Search previews** — Select a container to see its name, icon and contents beside the game's tooltip. If you turn tooltips off, the preview moves next to the search results.
- **Enhanced tooltips** — Identify items at a glance with inventory icons and color-coded world labels.

<table width="100%">
  <thead>
    <tr>
      <th width="50%">Loot preview</th>
      <th width="50%">Active Search preview</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td width="50%"><img src="docs/screenshots/03-controller-preview.png" width="100%" alt="Controller preview of a Mouldering Casket with loot worth 71 gold"></td>
      <td width="50%"><img src="docs/screenshots/09-active-search.png" width="100%" alt="Active Search showing all six stacks worth 71 gold beside the native tooltip"></td>
    </tr>
    <tr>
      <th width="50%">Locked container</th>
      <th width="50%">Unlocked container</th>
    </tr>
    <tr>
      <td width="50%"><img src="docs/screenshots/08-locked-chest.png" width="100%" alt="A locked chest with its contents hidden"></td>
      <td width="50%"><img src="docs/screenshots/04-unlocked-chest.png" width="100%" alt="The unlocked Moss-Covered Chest reveals a Haste Helm and 106 gold"></td>
    </tr>
    <tr>
      <th width="50%">Junk filtering</th>
      <th width="50%">Color-coded world labels</th>
    </tr>
    <tr>
      <td width="50%"><img src="docs/screenshots/05-junk-filter.png" width="100%" alt="A tin plate and a cooking pot in the preview of a crate marked (Empty)"></td>
      <td width="50%"><img src="docs/screenshots/06-world-tooltips.png" width="100%" alt="Color-coded labels for a logbook, poison, an elixir and herbs"></td>
    </tr>
  </tbody>
</table>

[Get Better Looting UI Plus on mod.io →](https://mod.io/g/baldursgate3/m/better-looting-ui-plus-loot-preview-tooltips)

## What counts as empty?

A crate containing only filtered clutter, such as a tin plate and a cooking pot, also counts as empty.

Both editions use the same [junk filter](src/core/junk.json). The upcoming GitHub builds cover 183 icon IDs, including rotten fish, mugs, shears and selected empty bottles. A crate with a healing potion among the clutter still counts as worth opening. **Plus still displays these items in the loot preview.**

**Nothing is removed or changed in the loot itself.** You can still open the container and take everything.

## Two editions. One better looting experience.

| Feature | [Lite](https://mod.io/g/baldursgate3/m/better-looting-ui-lite-empty-containers) | [Plus](https://mod.io/g/baldursgate3/m/better-looting-ui-plus-loot-preview-tooltips) |
| --- | :---: | :---: |
| Empty container detection | ✓ | ✓ |
| Junk filtering | ✓ | ✓ |
| Mouse & controller support | ✓ | ✓ |
| Active Search empty indicators | ✓ | ✓ |
| Loot previews | — | ✓ |
| Active Search loot previews | — | ✓ |
| Item icons | — | ✓ |
| Color-coded world labels | — | ✓ |

**Install only one edition.**

Prefer a simpler experience that keeps the original world labels? [**Check out Better Looting UI Lite →**](https://mod.io/g/baldursgate3/m/better-looting-ui-lite-empty-containers)

Want loot previews, item icons and color-coded world labels? [**Check out Better Looting UI Plus →**](https://mod.io/g/baldursgate3/m/better-looting-ui-plus-loot-preview-tooltips)

## Compatibility

- No ImprovedUI required.
- No Script Extender required.
- Supports both mouse & keyboard and controllers.

Other mods that replace the same HUD or tooltips may conflict.

## Install on Windows

1. Download one `.pak` from [Releases](https://github.com/leandro-pessano/better-looting-ui/releases).
2. Close the game and remove the other edition or any old ActiveSearchLootStatus build.
3. Copy the file to `%LOCALAPPDATA%\Larian Studios\Baldur's Gate 3\Mods`.
4. Launch the game and enable the mod under **Mod Manager > Installed**.

## Build both editions

Use Node.js 22 and your own copy of `Game.pak`. Adjust the path to your installation.

```sh
node build.js "D:\SteamLibrary\steamapps\common\Baldurs Gate 3\Data\Game.pak" --verify
```

Lite and Plus are versioned independently in `project.json`. The build writes separate Toolkit, GitHub and Nexus files to `dist/Lite/` and `dist/Plus/` and checks each package against its own version in `tests/`. Omit `--verify` when developing changes.

Both editions share [the core](src/core). [Plus](src/plus) adds preview panels and world labels. See the [build guide](docs/BUILD.md) for individual components and Lite-only builds.

## Support the author

Enjoying Better Looting UI? If you'd like to support my work, feel free to buy me a coffee.

<a href="https://ko-fi.com/thesquallrock">
  <img src="https://storage.ko-fi.com/cdn/kofi2.png?v=3" alt="Buy me a coffee" width="180">
</a>

*Always appreciated, never expected.*

## Credits and license

Created by **The SquallRock** ([@leandro-pessano](https://github.com/leandro-pessano)).

- [Enhanced World Tooltips](https://www.nexusmods.com/baldursgate3/mods/2037) inspired the previews.
- [Preemptively Label Containers](https://www.nexusmods.com/baldursgate3/mods/6313) inspired the empty indicator and informed the owlbear plush filter entry.
- [ImprovedUI](https://www.nexusmods.com/baldursgate3/mods/366) served as a compatibility reference.

Copyright © 2026 The SquallRock. Original code is licensed under the [GNU GPL version 3 only](LICENSE) (GPL-3.0-only), without warranty.

This grant excludes third-party material, including game-derived interface markup and resources owned by Larian Studios and its licensors. See the [BG3 Modding Terms](https://baldursgate3.game/mods/Larian_BG3_Modding_Terms.pdf).

*Better Looting UI is unofficial Fan Content permitted under the Fan Content Policy. Neither Larian Studios nor Wizards of the Coast sponsors or endorses this project. Some materials belong to Wizards of the Coast. © Wizards of the Coast LLC.*
