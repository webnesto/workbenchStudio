import vscode, { ColorThemeKind } from 'vscode';

import { IPalette } from './derive';
import { IThemePalette, PALETTES } from './palettes';
import { findAccent } from './swap';
import { activeThemeFile } from './themeFile';

/** The palette behind the selected theme, or undefined when we don't have one for it. */
export function studioTheme(): IThemePalette | undefined {
    const name = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme');
    return PALETTES.find(p => p.name === name || p.aliases?.includes(name || ''));
}

/**
 * The palette in effect: settings over the active theme. With another
 * publisher's theme, its own accent is used and the closest of ours (dark or
 * light) fills the rest.
 */
export function effectivePalette(own: IPalette | undefined): IPalette {
    const kind = vscode.window.activeColorTheme.kind;
    const type = kind === ColorThemeKind.Light || kind === ColorThemeKind.HighContrastLight ? 'light' : 'dark';
    const known = studioTheme();
    const { surface, accent, accent2, fixed } = known || PALETTES.find(p => p.type === type)!;
    const file = known ? undefined : activeThemeFile();
    const palette: IPalette = {
        surface,
        accent: (file && findAccent(file)) || accent,
        accent2,
        ...own,
        ownAccent: own?.accent,
        fixed: { ...fixed }
    };
    // The theme's exact text color was chosen for its own surface.
    if (own?.surface && own.surface !== surface) delete palette.fixed?.text;
    return palette;
}
