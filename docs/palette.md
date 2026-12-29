# Themes and palettes

Workbench Studio ships ten themes. Dark: Studio Dark, Ember, Ocean, Forest, Rose, Neon. Light: Studio Light, Paper, Sky, Meadow. Studio Dark is Catppuccin Mocha with hand-picked strips and markdown headings. The others are each generated from three colors, and all ten leave the workbench areas see-through (below):

- `surface`: backgrounds and borders. Text is derived from it for contrast.
- `accent`: focus, active tab, buttons, links, keywords.
- `accent2`: selection, badges, highlights, strings.

Error, warning, git, terminal and the remaining code colors keep their usual hues, tuned to the surface. Run **Workbench Studio: Choose Theme for This Workspace**, or set it in the workspace file:

```jsonc
"workbench.colorTheme": "Studio Light"
```

## Opacity

```jsonc
"workbenchStudio.palette": {
  "opacity": { "editor": 0.2, "sidebar": 0.27, "auxiliarybar": 0.27, "terminal": 0 }
}
```

This is the tint of each area's background, in the surface color. Background images keep their own opacity. `terminal` covers the whole bottom panel.

The tint and images only show where VSCode's own area colors are out of the way. The Studio themes take care of that, with two exceptions that keep Claude Code's panel readable: `sideBar.background` is never fully clear (Claude masks its collapsed boxes with it), and light themes keep `editor.background` solid (Claude's popups are built from it).

VSCode ignores two tab colors when they come from a theme, so set them yourself for a fully clear tab strip:

```jsonc
"workbench.colorCustomizations": {
  "editorGroupHeader.tabsBorder": "#00000000",
  "tab.inactiveBackground": "#00000000"
}
```

With another publisher's theme, also set `editor.background`, `panel.background`, `terminal.background`, `activityBar.background` and `statusBar.background` to `#00000000`, and give `sideBar.background` a low opacity.

## Recolor one workspace

Run **Workbench Studio: Choose Colors for This Workspace** and pick the accent, second accent and surface, from swatches or as hex. **Reset This Workspace to Its Theme's Colors** undoes it. Both edit this setting in the workspace file:

```jsonc
"workbenchStudio.palette": { "accent": "#fab387" }
```

Anything you leave out comes from the active theme. A second accent you choose also colors the status bar, activity bar, panel tabs, breadcrumbs and section headers.

With Studio Dark, Catppuccin Mocha or another publisher's theme, only the theme's accent is swapped, everywhere it appears; every other color stays as it was. Changing `surface` there also re-derives backgrounds and text. With the other Studio themes, everything derived from the color you change follows it.

VSCode has no API for calculated colors, so the ones that differ from the theme are written into that workspace's settings. Colors you set or change by hand there always win. `workbenchStudio.paletteStamp` records which entries are generated; leave it alone. Remove the three colors and the generated entries go too. This works even where `workbenchStudio.enabled` is `false`.

## Add a theme

1. Add an entry to `src/features/palette/palettes.ts`. Use `fixed` to pin exact code, text or heading colors.
2. Run `npm run themes`. It fails if any text falls below 4.5:1 contrast on its background.
3. Package and install the new version.

What each color derives from is in `src/features/palette/rules.ts`. The see-through areas are in `seeThroughColors` in `derive.ts`.

## Custom CSS

`--wbs-surface`, `--wbs-accent`, `--wbs-accent2` and `--wbs-text` are available to `workbenchStudio.css` and `cssFiles`.

## What needs a reload

Theme and palette colors apply live. The tint and the CSS variables need a reload, unless live preview is on.
