/**
 * Recoloring a finished theme: swap its accent wherever it appears and leave
 * every other color alone. Pure, like derive.ts.
 */
import {
    derive,
    extremeFor,
    IDerived,
    IPalette,
    IPaletteRules,
    mixRgb,
    parseHex,
    readable,
    rgbHex,
    seeThroughColors
} from './derive';

export interface ITokenRule {
    scope?: string | string[];
    settings: { foreground?: string; fontStyle?: string };
}

export interface IThemeFile {
    colors: Record<string, string>;
    tokenColors: ITokenRule[];
    semanticTokenColors: Record<string, string | { foreground?: string }>;
}

const MIN = 4.5;
const ACCENT_KEYS = ['activityBarBadge.background', 'button.background', 'focusBorder', 'textLink.foreground'];
/** Workbench chrome that takes the second accent once a workspace picks one. */
const SECOND_ACCENT = [
    'activityBar.foreground',
    'activityBarTop.foreground',
    'breadcrumb.activeSelectionForeground',
    'breadcrumb.focusForeground',
    'breadcrumb.foreground',
    'modernActivityBarItem.activeForeground',
    'modernActivityBarItem.hoverForeground',
    'modernTab.activeForeground',
    'modernTab.hoverForeground',
    'panelTitle.activeForeground',
    'sideBarSectionHeader.foreground',
    'statusBar.foreground',
    'statusBar.noFolderForeground'
];
const SECOND_ACCENT_DIM = [
    'activityBar.inactiveForeground',
    'activityBarTop.inactiveForeground',
    'panelTitle.inactiveForeground'
];

const HOVERS: Record<string, string> = {
    'button.hoverBackground': 'button.background',
    'extensionButton.prominentHoverBackground': 'extensionButton.prominentBackground'
};

/** Lowercase #rrggbb or #rrggbbaa; undefined for anything that isn't a hex color. */
function normalize(hex: unknown): string | undefined {
    if (typeof hex !== 'string') return undefined;
    const short = /^#([0-9a-f]{3,4})$/i.exec(hex);
    const long = short ? '#' + [...short[1]].map(d => d + d).join('') : hex;
    return /^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(long) ? long.toLowerCase() : undefined;
}

/** The color a theme uses as its accent, judged by what it paints badges, buttons and focus with. */
export function findAccent(theme: IThemeFile): string | undefined {
    return ACCENT_KEYS.map(key => normalize(theme.colors[key])).find(hex => hex?.length === 7);
}

/**
 * Status bar, activity bar, panel tabs, breadcrumbs and section headers in the
 * chosen second accent. Editor tabs inherit from the panel tabs' setting, so
 * they are pinned to `editorTab`, the color they have without this.
 */
export function secondAccentColors(
    own: IPalette,
    full: IPalette,
    editorTab: string = full.accent as string
): Record<string, string> {
    if (!own.accent2) return {};
    const surface = parseHex(full.surface, 'surface');
    const accent2 = parseHex(own.accent2, 'accent2');
    const bright = rgbHex(readable(accent2, surface, MIN));
    const dim = rgbHex(readable(mixRgb(accent2, surface, 0.3), surface, MIN));
    return Object.fromEntries([
        ...SECOND_ACCENT.map(key => [key, bright]),
        ...SECOND_ACCENT_DIM.map(key => [key, dim]),
        ['modernEditorTab.activeForeground', editorTab],
        ['modernEditorTab.hoverForeground', editorTab]
    ]);
}

/**
 * @param from  the theme's own accent(s)
 * @param own   the workspace's choices; only the ones set are applied
 * @param full  `own` with the gaps filled in, used when the surface changes
 * @returns only the entries that differ from the theme
 */
export function recolorTheme(
    theme: IThemeFile,
    from: { accent?: string; accent2?: string },
    own: IPalette,
    full: IPalette,
    rules: IPaletteRules
): IDerived {
    const surface = parseHex(full.surface, 'surface');
    const swaps = new Map<string, string>();
    for (const key of ['accent', 'accent2'] as const) {
        const [old, chosen] = [normalize(from[key]), own[key]];
        if (old && chosen) swaps.set(old, rgbHex(readable(parseHex(chosen, key), surface, MIN)));
    }
    const isAccent = (hex: string): boolean =>
        [from.accent, from.accent2].some(accent => normalize(accent) === hex.slice(0, 7));
    const swap = (value: unknown): string | undefined => {
        const hex = normalize(value);
        const to = hex && swaps.get(hex.slice(0, 7));
        return to && to + hex.slice(7);
    };
    /** Code colors: swapped, or on a new surface lifted until they read on it. */
    const ink = (value: unknown): string | undefined => {
        const hex = swap(value) || (own.surface ? normalize(value) : undefined);
        if (!hex || !own.surface) return hex;
        return rgbHex(readable(parseHex(hex.slice(0, 7), 'theme color'), surface, MIN)) + hex.slice(7);
    };

    const colors: Record<string, string> = {};
    if (own.surface) {
        const derived = derive(full, rules).colors;
        // Areas this theme leaves see-through stay that way; a solid theme stays solid.
        for (const [key, value] of Object.entries(seeThroughColors(own.surface))) {
            if (normalize(theme.colors[key])?.length === 9) derived[key] = value;
        }
        for (const [key, value] of Object.entries(derived)) {
            const current = normalize(theme.colors[key]);
            if (!current || !isAccent(current)) colors[key] = value;
        }
    }
    for (const [key, value] of Object.entries(theme.colors)) {
        const next = swap(value);
        if (next) colors[key] = next;
    }
    for (const [hover, base] of Object.entries(HOVERS)) {
        const to = swap(theme.colors[base]);
        if (to && theme.colors[hover] && !swap(theme.colors[hover])) {
            const rgb = parseHex(to.slice(0, 7), base);
            colors[hover] = rgbHex(mixRgb(rgb, extremeFor(surface), 0.2));
        }
    }
    const editorTab = colors['tab.activeForeground'] || normalize(theme.colors['tab.activeForeground']);
    Object.assign(colors, secondAccentColors(own, full, editorTab));
    for (const [key, value] of Object.entries(colors)) {
        if (normalize(theme.colors[key]) === value) delete colors[key];
    }

    // A scope the theme sets again further down is decided there, not here.
    const lastRule = new Map<string, number>();
    const scopesOf = (rule: ITokenRule): string[] =>
        [rule.scope || []].flat().flatMap(s =>
            s
                .split(',')
                .map(part => part.trim())
                .filter(Boolean)
        );
    theme.tokenColors.forEach((rule, i) => {
        if (normalize(rule.settings.foreground)) scopesOf(rule).forEach(scope => lastRule.set(scope, i));
    });
    const textMateRules = theme.tokenColors.flatMap((rule, i) => {
        const foreground = ink(rule.settings.foreground);
        if (!foreground || foreground === normalize(rule.settings.foreground)) return [];
        return scopesOf(rule)
            .filter(scope => lastRule.get(scope) === i)
            .map(scope => ({ scope, settings: { foreground } }));
    });

    const semanticRules: Record<string, string> = {};
    for (const [selector, value] of Object.entries(theme.semanticTokenColors)) {
        const current = typeof value === 'string' ? value : value?.foreground;
        const next = ink(current);
        if (next && next !== normalize(current)) semanticRules[selector] = next;
    }
    return { colors, textMateRules, semanticRules };
}
