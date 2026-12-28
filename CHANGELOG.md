# Changelog

## Pending GitHub release

Install one edition at a time. These builds are pending publication on GitHub.

### Lite 1.1.0.0

- Expanded the shared junk filter to cover rotten fish, selected empty bottles, mugs and shears. You can still take every item.
- The empty indicator now checks inventory rows only when the target is a container with loot. It reads the counts directly, removing six intermediate text elements across mouse, controller and Active Search.

### Plus 1.2.0.1

- Restores the Plus preview files missing from the 1.2.0.0 Toolkit export.

- Includes the same junk filter and empty indicator changes as Lite 1.1.0.0.
- Added the total gold value to the right of the container name in the detailed preview and Active Search. The total includes filtered clutter and counts each stack once, including stacks beyond the visible rows. For more than 24 stacks, the header shows a dash.
- Each preview now uses one inventory list and releases its source when the panel is hidden. Item names reuse the icon’s junk classification.
- Locked containers still hide their loot previews.

### For contributors

Both editions use the same core. Plus adds its own layouts and components during the build. Release packages use the same XAML as the verified test builds.
