<h1><img src="docs/artwork/logo.png" width="56" align="absmiddle" alt=""> Better Looting UI</h1>

*Spend more time exploring and less time opening empty barrels.*

<p align="center">
  <img src="docs/artwork/lite.png" width="48%" alt="Better Looting UI Lite">
  <img src="docs/artwork/plus.png" width="48%" alt="Better Looting UI Plus">
</p>

Better Looting UI helps you identify empty containers and preview loot before opening them in Baldur's Gate 3.

This also works on crates and barrels that the game normally skips when highlighting nearby objects.

**Install only one edition.** Both support mouse and keyboard as well as a controller. Neither requires ImprovedUI or Script Extender.

- **Lite** shows the **(Empty)** indicator on hover, in the controller's interaction prompt and in Active Search.
- **Plus** includes all Lite features and adds loot previews, inventory icons and color-coded world labels.

<table width="100%">
  <thead>
    <tr>
      <th width="50%">Both editions</th>
      <th width="50%">Plus</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td width="50%">
        <img src="docs/screenshots/01-controller-empty.png" width="100%" alt="Open (Empty) beside a wooden barrel">
      </td>
      <td width="50%">
        <img src="docs/screenshots/03-controller-preview.png" width="100%" alt="A shovel shown inside a closed barrel">
      </td>
    </tr>
    <tr>
      <td width="50%">
        <img src="docs/screenshots/02-mouse-empty.png" width="100%" alt="Empty barrel on hover">
      </td>
      <td width="50%">
        <img src="docs/screenshots/06-world-tooltips.png" width="100%" alt="Highlighted books and notes">
      </td>
    </tr>
  </tbody>
</table>

**What counts as empty?**

A crate containing only filtered clutter, such as a tin plate and a cooking pot, also counts as empty.

The [junk filter](src/junk.json) uses 173 item icon IDs to identify selected clutter. **Plus still displays these items in the loot preview.**

**Nothing is removed or changed in the loot itself.** You can still open the container and take everything.

<details>
<summary>More screenshots</summary>

| Active Search | Active Search (Plus) |
| --- | --- |
| ![Active Search](docs/screenshots/07-active-search-lite.png) | ![Shovel beside Search Results](docs/screenshots/04-active-search.png) |
| **Junk filter (Plus preview)** | **World labels (Plus)** |
| ![A plate and pot count as junk](docs/screenshots/05-junk-filter.png) | ![Highlighted books and notes](docs/screenshots/06-world-tooltips.png) |

</details>

## Features

### Both editions

- **Mouse & keyboard:** identify empty containers simply by hovering over them.
- **Controller:** see whether a container is empty directly in the interaction prompt.
- **Active Search:** hold A on an Xbox controller to check several containers at once.
- **Junk filtering:** identify containers holding only selected clutter.

### Lite

- **Vanilla-friendly:** preserves the original world labels.

### Plus

- **Loot previews:** hold Left Alt or R3 to preview the contents of nearby containers.
- **Active Search previews:** select a container in Active Search to preview its contents beside the results.
- **Enhanced tooltips:** identify items at a glance with inventory icons and color-coded world labels.

## Default controls

| Action | Mouse and keyboard | Xbox controller |
| --- | --- | --- |
| Check a container | Hover over it | Target it |
| Highlight items and preview nearby loot (Plus) | Hold Left Alt | Hold R3 |
| Open Active Search | — | Hold A |

## Install on Windows

1. Download one `.pak` from [Releases](https://github.com/leandro-pessano/better-looting-ui/releases).
2. Close the game and remove the other edition or any old ActiveSearchLootStatus build.
3. Copy the file to `%LOCALAPPDATA%\Larian Studios\Baldur's Gate 3\Mods`.
4. Launch the game and enable the mod under **Mod Manager > Installed**.

Other HUD or tooltip mods may conflict.

## Build both editions

Use Node.js 22 and your own copy of `Game.pak`. Adjust the path to your installation.

```sh
node build.js "D:\SteamLibrary\steamapps\common\Baldurs Gate 3\Data\Game.pak" --verify
```

The build writes both packages to `dist/` and checks their release hashes. Omit `--verify` when developing changes.

## Credits and license

By **The SquallRock** ([@leandro-pessano](https://github.com/leandro-pessano)).

[Enhanced World Tooltips](https://www.nexusmods.com/baldursgate3/mods/2037) inspired the previews. [Preemptively Label Containers](https://www.nexusmods.com/baldursgate3/mods/6313) inspired the empty indicator and informed the owlbear plush filter entry. [ImprovedUI](https://www.nexusmods.com/baldursgate3/mods/366) served as a compatibility reference.

Copyright (c) 2026 The SquallRock. Original code is licensed under the [GNU GPL version 3 only](LICENSE) (GPL-3.0-only), without warranty. This grant excludes third-party material, including game-derived interface markup and resources owned by Larian Studios and its licensors. See the [BG3 Modding Terms](https://baldursgate3.game/mods/Larian_BG3_Modding_Terms.pdf).

Unofficial fan project, unaffiliated with Larian Studios.
