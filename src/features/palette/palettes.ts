import { IPalette } from './derive';

export interface IThemePalette extends Required<Pick<IPalette, 'surface' | 'accent' | 'accent2'>> {
    /** Shown in the theme picker and used as the `workbench.colorTheme` value. */
    name: string;
    type: 'dark' | 'light';
    /** Fixed values for colors that would otherwise derive; see `paletteBases` for the names. */
    fixed?: IPalette['fixed'];
    /**
     * A finished theme in themes/base to ship as is, with `overrides` and any fixed
     * headings on top. The three colors then only say what recoloring swaps.
     */
    base?: string;
    overrides?: Record<string, string>;
    /** Other themes with the same colors, recolored the same way. */
    aliases?: string[];
}

/**
 * The themes this extension ships. To add one: add an entry, then run
 * `npm run themes`, which writes themes/*.json and package.json's theme list and
 * fails if any text would be hard to read.
 */
export const PALETTES: IThemePalette[] = [
    {
        name: 'Studio Dark',
        type: 'dark',
        surface: '#282828',
        accent: '#cba6f7',
        accent2: '#94e2d5',
        // Catppuccin Mocha (MIT) with hand-picked strips and markdown headings.
        base: 'catppuccin-mocha.json',
        aliases: ['Catppuccin Mocha'],
        overrides: {
            'editorGroupHeader.tabsBackground': '#00000040',
            'editorStickyScroll.background': '#3c3c3c7b',
            'sideBarSectionHeader.background': '#000000ab',
            'sideBarStickyScroll.background': '#252525e0',
            'sideBarTitle.background': '#3737373a',
            'terminalStickyScroll.background': '#5959595c'
        },
        // Used when a workspace changes the surface and colors have to be derived.
        fixed: {
            text: '#cdd6f4',
            string: '#a6e3a1',
            comment: '#9399b2',
            punctuation: '#9399b2',
            operator: '#94e2d5',
            language: '#f38ba8',
            parameter: '#eba0ac',
            attribute: '#f9e2af',
            red: '#f38ba8',
            orange: '#fab387',
            yellow: '#f9e2af',
            green: '#a6e3a1',
            cyan: '#89dceb',
            blue: '#89b4fa',
            magenta: '#f5c2e7',
            heading1: '#ff5e78',
            heading2: '#ffb627',
            heading3: '#9f5adb',
            heading4: '#4ecdc4',
            heading5: '#a8e10c',
            heading6: '#9b98bc'
        }
    },
    { name: 'Studio Ember', type: 'dark', surface: '#2b2320', accent: '#ff9e64', accent2: '#ffd166' },
    { name: 'Studio Ocean', type: 'dark', surface: '#1d2730', accent: '#7cc4ff', accent2: '#7fe0c3' },
    { name: 'Studio Forest', type: 'dark', surface: '#212a23', accent: '#a7d67e', accent2: '#f0c674' },
    { name: 'Studio Rose', type: 'dark', surface: '#2a2128', accent: '#ff8fb8', accent2: '#c9a6ff' },
    { name: 'Studio Neon', type: 'dark', surface: '#1a1626', accent: '#ff5edb', accent2: '#3df2e0' },
    { name: 'Studio Light', type: 'light', surface: '#dfdfdf', accent: '#6c3fa8', accent2: '#17675d' },
    { name: 'Studio Paper', type: 'light', surface: '#f3ead8', accent: '#a8481f', accent2: '#2f6b5e' },
    { name: 'Studio Sky', type: 'light', surface: '#e4edf5', accent: '#1f5fa8', accent2: '#8a3f7d' },
    { name: 'Studio Meadow', type: 'light', surface: '#e6eee0', accent: '#3d6b22', accent2: '#8a4f12' }
];

/** Offered by the color picker command, next to typing a hex value. */
export const SWATCHES: [name: string, hex: string][] = [
    ['Red', '#ff6b6b'],
    ['Coral', '#ff8a70'],
    ['Orange', '#ff9e64'],
    ['Amber', '#ffb627'],
    ['Yellow', '#f9e2af'],
    ['Lime', '#a8e10c'],
    ['Green', '#a6e3a1'],
    ['Teal', '#4ecdc4'],
    ['Aqua', '#94e2d5'],
    ['Sky', '#89dceb'],
    ['Blue', '#89b4fa'],
    ['Indigo', '#8c8cff'],
    ['Violet', '#9f5adb'],
    ['Mauve', '#cba6f7'],
    ['Magenta', '#ff5edb'],
    ['Pink', '#ff8fb8'],
    ['Grey', '#9b98bc']
];
