/**
 * Palette derivation: three core colors + a rule table -> finished hex colors.
 *
 * Pure (no vscode import): tools/build-themes.cjs runs it in plain node to
 * generate the shipped themes, and the extension runs it to recolor a workspace.
 */

export type TPaletteSection = 'editor' | 'sidebar' | 'auxiliarybar' | 'terminal';

export interface IPalette {
    surface?: string;
    accent?: string;
    accent2?: string;
    /** Background tint per area, 0..1. Independent of image opacity. */
    opacity?: Partial<Record<TPaletteSection, number>>;
    /** The accent this workspace chose itself, if any; colors titles that have no setting of their own. */
    ownAccent?: string;
    /** Set by themes: exact values for bases that would otherwise derive. */
    fixed?: Record<string, string>;
}

export interface IColorRule {
    /** surface | accent | accent2 | text | onAccent | onAccent2 | shade | black | white | red | orange | yellow | green | cyan | blue | magenta */
    from: string;
    /** [base, amount]: amount 0..1 of the way from `from` to `base`. */
    mix?: [string, number];
    alpha?: number;
    /** Minimum contrast against the surface; the color moves toward black/white to reach it. */
    min?: number;
}

export interface ITokenColorRule extends IColorRule {
    fontStyle?: string;
}

export interface IPaletteRules {
    /** workbench.colorCustomizations key -> rule */
    colors?: Record<string, IColorRule>;
    /** TextMate scope -> rule */
    tokenColors?: Record<string, ITokenColorRule>;
}

export interface ITextMateRule {
    scope: string;
    settings: { foreground: string; fontStyle?: string };
}

export interface IDerived {
    colors: Record<string, string>;
    textMateRules: ITextMateRule[];
    /** Semantic token selector -> color. */
    semanticRules?: Record<string, string>;
}

type TRgb = [number, number, number];

const BLACK: TRgb = [0, 0, 0];
const WHITE: TRgb = [255, 255, 255];

/** Hues whose meaning is fixed (error, added, ...). Leaned toward the accent so they sit with the palette. */
const HUES: Record<string, TRgb> = {
    red: [229, 72, 77],
    orange: [229, 128, 58],
    yellow: [217, 165, 32],
    green: [79, 174, 90],
    cyan: [47, 165, 165],
    blue: [74, 143, 224],
    magenta: [199, 95, 184]
};

const round = (n: number): number => Math.floor(n + 0.5);
const clamp01 = (n: number): number => Math.max(0, Math.min(1, n));

export function parseHex(hex: unknown, name: string): TRgb {
    if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) {
        throw new Error(`palette ${name}: expected #rrggbb, got ${JSON.stringify(hex)}`);
    }
    return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as TRgb;
}

export function mixRgb(a: TRgb, b: TRgb, amount: number): TRgb {
    const t = clamp01(amount);
    return a.map((v, i) => round(v + (b[i] - v) * t)) as TRgb;
}

/** Whichever of black/white contrasts more with `bg`; always at least 4.5:1. */
export function extremeFor(bg: TRgb): TRgb {
    return contrast(BLACK, bg) >= contrast(WHITE, bg) ? BLACK : WHITE;
}

function luminance(rgb: TRgb): number {
    const [r, g, b] = rgb.map(v => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, 1..21. */
export function contrast(a: TRgb, b: TRgb): number {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}

/** Move `rgb` toward black/white in small steps until it reads on `bg`. */
export function readable(rgb: TRgb, bg: TRgb, min: number): TRgb {
    const target = extremeFor(bg);
    for (let t = 0; t < 1; t += 0.02) {
        const candidate = mixRgb(rgb, target, t);
        if (contrast(candidate, bg) >= min) return candidate;
    }
    return target;
}

export const rgbHex = (rgb: TRgb): string => toHex(rgb);

function toHex(rgb: TRgb, alpha?: number): string {
    const parts: number[] = [...rgb];
    if (alpha !== undefined && alpha < 1) {
        parts.push(round(clamp01(alpha) * 255));
    }
    return '#' + parts.map(n => n.toString(16).padStart(2, '0')).join('');
}

/** The three core colors plus the ones that always follow from them. */
export function paletteBases(palette: IPalette): Record<string, TRgb> {
    const surface = parseHex(palette.surface, 'surface');
    const accent = parseHex(palette.accent, 'accent');
    const accent2 = parseHex(palette.accent2, 'accent2');
    // Contrast color, tinted toward the accent, then softened toward the surface.
    const text = mixRgb(mixRgb(extremeFor(surface), accent, 0.2), surface, 0.1);
    const hues = Object.fromEntries(Object.entries(HUES).map(([name, rgb]) => [name, mixRgb(rgb, accent, 0.12)]));
    const derived: Record<string, TRgb> = {
        ...hues,
        surface,
        accent,
        accent2,
        text,
        onAccent: readable(mixRgb(accent, extremeFor(accent), 0.85), accent, 4.5),
        onAccent2: readable(mixRgb(accent2, extremeFor(accent2), 0.85), accent2, 4.5),
        // For recessed strips: black on a dark surface, only a darker surface on a
        // light one, so dark text on it stays readable.
        shade: extremeFor(surface) === WHITE ? BLACK : mixRgb(surface, BLACK, 0.25),
        string: accent2,
        comment: mixRgb(text, surface, 0.4),
        punctuation: mixRgb(text, surface, 0.2),
        operator: mixRgb(text, surface, 0.2),
        language: hues.orange,
        parameter: hues.cyan,
        attribute: hues.cyan,
        heading1: accent,
        heading2: accent2,
        heading3: mixRgb(accent, accent2, 0.5),
        heading4: mixRgb(accent, text, 0.5),
        heading5: mixRgb(accent2, text, 0.5),
        heading6: mixRgb(text, surface, 0.3),
        black: BLACK,
        white: WHITE
    };
    for (const [name, hex] of Object.entries(palette.fixed || {})) {
        if (!(name in derived)) throw new Error(`palette fixed: unknown color "${name}"`);
        derived[name] = parseHex(hex, name);
    }
    return derived;
}

/** Hand-picked colors are kept exact down to this contrast, below which they get lifted too. */
const FIXED_MIN = 3;

function resolveRule(
    rule: IColorRule,
    bases: Record<string, TRgb>,
    name: string,
    fixed: Record<string, string> = {}
): string {
    const base = (key: string): TRgb => {
        if (!Object.prototype.hasOwnProperty.call(bases, key)) {
            throw new Error(`palette rule ${name}: unknown color "${key}"`);
        }
        return bases[key];
    };
    const from = base(rule.from);
    const mixed = rule.mix ? mixRgb(from, base(rule.mix[0]), rule.mix[1]) : from;
    const min = rule.min && !rule.mix && rule.from in fixed ? FIXED_MIN : rule.min;
    return toHex(min ? readable(mixed, bases.surface, min) : mixed, rule.alpha);
}

export function derive(palette: IPalette, rules: IPaletteRules): IDerived {
    const bases = paletteBases(palette);
    const colors: Record<string, string> = {};
    for (const [key, rule] of Object.entries(rules.colors || {})) {
        colors[key] = resolveRule(rule, bases, key, palette.fixed);
    }
    const textMateRules = Object.entries(rules.tokenColors || {}).map(([scope, rule]) => ({
        scope,
        settings: {
            foreground: resolveRule(rule, bases, scope, palette.fixed),
            ...(rule.fontStyle ? { fontStyle: rule.fontStyle } : {})
        }
    }));
    return { colors, textMateRules };
}

/** Workbench areas the Studio themes leave clear: images and `opacity` tints show there instead. */
const CLEAR_AREAS = [
    'activityBar.background',
    'editorGroupHeader.noTabsBackground',
    'editorGroupHeader.tabsBorder',
    'editorGutter.background',
    // Modern UI only takes a theme's active tab color from this one, not tab.activeBackground.
    'modernEditorTab.activeBackground',
    'panel.background',
    'statusBar.background',
    'surface.background',
    'tab.activeBackground',
    'tab.inactiveBackground',
    'terminal.background',
    'tree.tableOddRowsBackground'
];

/**
 * The see-through part of every Studio theme.
 *
 * `sideBar.background` is never fully clear: Claude's panel is filled with it and
 * masks its collapsed boxes with it, so their text is only as visible as this
 * color is solid. `editor.background` stays solid on light surfaces, where
 * Claude's popups are built from it.
 */
export function seeThroughColors(surfaceHex: string): Record<string, string> {
    const surface = parseHex(surfaceHex, 'surface');
    const isLight = extremeFor(surface) === BLACK;
    return {
        ...Object.fromEntries(CLEAR_AREAS.map(key => [key, toHex(BLACK, 0)])),
        'sideBar.background': toHex(surface, isLight ? 0.85 : 0.275),
        // Clear, but VS Code paints the window behind everything in its solid form.
        ...(isLight ? {} : { 'editor.background': '#1b1b1b00' })
    };
}

/** #part id per user-facing area name. The terminal lives in the bottom panel. */
const PART_IDS = { sidebar: 'sidebar', auxiliarybar: 'auxiliarybar', terminal: 'panel' } as const;

/**
 * Per-workspace CSS: palette variables for custom CSS to use, plus one tint per
 * area at its configured opacity. The tint is painted on the outermost box only
 * and nested boxes are cleared, so the opacity you set is the opacity you see.
 *
 * `wsSelector` (`:root[data-wbs-ws=…]`) also lifts specificity above the baked
 * surfaceOpacity rules, so an explicit palette opacity wins over that knob.
 */
export function buildPaletteCss(palette: IPalette, wsSelector: string): string {
    const bases = paletteBases(palette);
    const vars = ['surface', 'accent', 'accent2', 'text'].map(n => `--wbs-${n}: ${toHex(bases[n])};`);
    const out = [`${wsSelector} { ${vars.join(' ')} }`];
    // Cleared areas show whatever is behind the workbench, which is dark. Give a
    // light palette a light backing so dark text stays readable without images.
    if (extremeFor(bases.surface) === BLACK) {
        out.push(`${wsSelector} body { background-color: ${toHex(bases.surface)} !important; }`);
    }
    if (palette.ownAccent) {
        // The secondary sidebar's title shares its setting with the panel tabs.
        const accent = rgbHex(readable(parseHex(palette.ownAccent, 'accent'), bases.surface, 4.5));
        const title = `${wsSelector} #workbench\\.parts\\.auxiliarybar > .title`;
        out.push(
            `${title} > .composite-bar-container .action-item:not(.icon) > .action-label:not(.codicon), ${title} > .title-label h2 { color: ${accent} !important; }`
        );
    }
    const opacity = palette.opacity || {};
    const fill = (value: number): string => toHex(bases.surface, clamp01(value));

    if (typeof opacity.editor === 'number') {
        const area = `${wsSelector} [id='workbench.parts.editor'] .editor-group-container > .editor-container`;
        out.push(
            `${area} { background-color: ${fill(opacity.editor)} !important; }`,
            `${area} .monaco-editor, ${area} .overflow-guard > .monaco-scrollable-element > .monaco-editor-background { background-color: transparent !important; }`
        );
    }
    for (const [section, id] of Object.entries(PART_IDS) as [keyof typeof PART_IDS, string][]) {
        const value = opacity[section];
        if (typeof value !== 'number') continue;
        const part = `${wsSelector} .split-view-view > #workbench\\.parts\\.${id}`;
        out.push(
            `${part} { background-color: ${fill(value)} !important; }`,
            `${part} > .content, ${part} .monaco-pane-view .pane, ${part} .monaco-pane-view .pane > .pane-header { background-color: transparent !important; }`
        );
    }
    return out.join('\n');
}
