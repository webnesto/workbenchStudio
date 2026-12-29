const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const { derive, buildPaletteCss, contrast, seeThroughColors } = require('../out/features/palette/derive.js');
const { mergeManaged } = require('../out/features/palette/managed.js');
const { PALETTES, SWATCHES } = require('../out/features/palette/palettes.js');
const { RULES } = require('../out/features/palette/rules.js');
const { recolorTheme, secondAccentColors } = require('../out/features/palette/swap.js');
const pkg = require('../package.json');
const { unreadable } = require('./readability.cjs');

const palette = { surface: '#282828', accent: '#cba6f7', accent2: '#94e2d5' };
const rules = {
    colors: {
        'sideBarStickyScroll.background': { from: 'surface', alpha: 0.88 },
        focusBorder: { from: 'accent' },
        'input.background': { from: 'surface', mix: ['white', 0.5] }
    },
    tokenColors: { h1: { from: 'accent2', fontStyle: 'bold' } }
};
const empty = { colors: {}, semanticRules: {}, stamp: '' };

test('derives alpha, plain and mixed colors', () => {
    const { colors, textMateRules } = derive(palette, rules);
    assert.deepEqual(colors, {
        'sideBarStickyScroll.background': '#282828e0',
        focusBorder: '#cba6f7',
        'input.background': '#949494'
    });
    assert.deepEqual(textMateRules, [{ scope: 'h1', settings: { foreground: '#94e2d5', fontStyle: 'bold' } }]);
});

test('text contrasts with light and dark surfaces', () => {
    const text = surface =>
        parseInt(derive({ ...palette, surface }, { colors: { t: { from: 'text' } } }).colors.t.slice(1, 3), 16);
    assert.ok(text('#282828') > 180);
    assert.ok(text('#dfdfdf') < 80);
});

test('rejects bad colors and unknown names', () => {
    assert.throws(() => derive({ ...palette, accent: 'red' }, rules), /accent/);
    assert.throws(() => derive(palette, { colors: { x: { from: 'nope' } } }), /nope/);
});

test('re-running changes nothing, and a new palette replaces only generated colors', () => {
    const first = mergeManaged({ ...empty, colors: { 'tab.border': '#111111' } }, derive(palette, rules), []);
    assert.deepEqual(mergeManaged(first, derive(palette, rules), []), first);
    const second = mergeManaged(first, derive({ ...palette, accent: '#ff0000' }, rules), []);
    assert.equal(second.colors.focusBorder, '#ff0000');
    assert.equal(second.colors['tab.border'], '#111111');
});

test('hand edits to a generated color survive, including palette removal', () => {
    const first = mergeManaged(empty, derive(palette, rules), []);
    const edited = { ...first, colors: { ...first.colors, focusBorder: '#123456' } };
    assert.equal(mergeManaged(edited, derive(palette, rules), []).colors.focusBorder, '#123456');
    const removed = mergeManaged(edited, null, []);
    assert.deepEqual(removed, {
        colors: { focusBorder: '#123456' },
        textMateRules: undefined,
        semanticRules: {},
        stamp: ''
    });
});

test('user-level token rules are carried over; a hand-written workspace array is untouched', () => {
    const other = { scope: 'comment', settings: { foreground: '#777777' } };
    assert.deepEqual(
        mergeManaged(empty, derive(palette, rules), [other]).textMateRules.map(r => r.scope),
        ['h1', 'comment']
    );
    assert.deepEqual(mergeManaged({ ...empty, textMateRules: [other] }, derive(palette, rules), []).textMateRules, [
        other
    ]);
});

test('CSS tints only the areas that were set, including zero', () => {
    const css = buildPaletteCss({ ...palette, opacity: { terminal: 0.5, sidebar: 0 } }, ':root[x]');
    assert.match(css, /parts\\\.panel \{ background-color: #28282880 !important/);
    assert.match(css, /parts\\\.sidebar \{ background-color: #28282800 !important/);
    assert.doesNotMatch(css, /auxiliarybar|parts\.editor/);
});

test('shade is black on dark surfaces and only slightly darker on light ones', () => {
    const shade = surface => derive({ ...palette, surface }, { colors: { s: { from: 'shade' } } }).colors.s;
    assert.equal(shade('#282828'), '#000000');
    assert.equal(shade('#dfdfdf'), '#a7a7a7');
});

test('min lifts any color to a readable contrast', () => {
    for (const surface of ['#282828', '#dfdfdf', '#102040', '#fff4e0']) {
        for (const accent of ['#333333', '#eeeeee', '#ff0000', '#00ff88']) {
            const p = { surface, accent, accent2: accent };
            assert.deepEqual(unreadable(p, { ...derive(p, RULES), colors: {} }), [], `${surface} ${accent}`);
        }
    }
});

const DERIVED = PALETTES.filter(p => !p.base);

test('every derived theme is readable and up to date on disk', () => {
    for (const palette of DERIVED) {
        const { colors, textMateRules } = derive(palette, RULES);
        assert.deepEqual(unreadable(palette, { colors, textMateRules }), []);
        const entry = pkg.contributes.themes.find(t => t.id === palette.name);
        const onDisk = require(path.join('..', entry.path));
        assert.deepEqual(onDisk.colors, { ...colors, ...seeThroughColors(palette.surface) });
        assert.deepEqual(onDisk.tokenColors, textMateRules);
    }
});

test('the readability check catches unreadable text', () => {
    const problems = unreadable(palette, { colors: { foreground: '#303030' }, textMateRules: [] });
    assert.equal(problems.length, 1);
});

test('light palettes get a light backing, dark ones do not', () => {
    assert.match(buildPaletteCss({ ...palette, surface: '#dfdfdf' }, ':root[x]'), /body \{ background-color: #dfdfdf/);
    assert.doesNotMatch(buildPaletteCss(palette, ':root[x]'), /body/);
});

test('every swatch works as an accent on every theme', () => {
    for (const theme of DERIVED) {
        for (const [name, hex] of SWATCHES) {
            const palette = { ...theme, accent: hex, accent2: hex };
            const problems = unreadable(palette, derive(palette, RULES));
            assert.deepEqual(
                problems.filter(p => !/hoverBackground/i.test(p)),
                [],
                `${theme.name} + ${name}`
            );
        }
    }
});

const studioDark = require('../themes/studio-dark.json');
const mocha = require('../themes/base/catppuccin-mocha.json');
const dark = PALETTES[0];
const recolorDark = own => recolorTheme(studioDark, dark, own, { ...dark, ...own }, RULES);

test('Studio Dark is Mocha plus the overrides, see-through areas and headings, nothing else', () => {
    assert.deepEqual(studioDark.colors, { ...mocha.colors, ...dark.overrides, ...seeThroughColors(dark.surface) });
    assert.deepEqual(studioDark.tokenColors.slice(0, mocha.tokenColors.length), mocha.tokenColors);
    assert.deepEqual(studioDark.semanticTokenColors, mocha.semanticTokenColors);
    const headings = studioDark.tokenColors.slice(mocha.tokenColors.length).map(r => r.settings.foreground);
    assert.deepEqual(headings, ['#ff5e78', '#ffb627', '#9f5adb', '#4ecdc4', '#a8e10c', '#9b98bc']);
});

test('a new accent replaces every use of the old one and touches nothing else', () => {
    const { colors, textMateRules, semanticRules } = recolorDark({ accent: '#ff9e64' });
    const uses = Object.keys(studioDark.colors).filter(k => studioDark.colors[k].toLowerCase().startsWith('#cba6f7'));
    const hovers = ['button.hoverBackground', 'extensionButton.prominentHoverBackground'];
    assert.deepEqual(Object.keys(colors).sort(), [...uses, ...hovers].sort());
    for (const key of uses) assert.equal(colors[key], '#ff9e64' + studioDark.colors[key].slice(7).toLowerCase());
    assert.ok(textMateRules.length > 0 && textMateRules.every(r => r.settings.foreground === '#ff9e64'));
    assert.equal(Object.keys(semanticRules).length, 4);
});

test("choosing the theme's own accent changes no color that uses it", () => {
    const { colors, textMateRules } = recolorDark({ accent: '#cba6f7' });
    assert.deepEqual(
        Object.keys(colors).filter(k => !/hover/i.test(k)),
        []
    );
    assert.deepEqual(textMateRules, []);
});

test('a dark accent is lifted, and a light surface keeps code readable', () => {
    const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    assert.ok(contrast(rgb(recolorDark({ accent: '#9f5adb' }).colors['icon.foreground']), rgb('#282828')) >= 4.5);
    const light = recolorDark({ surface: '#dfdfdf' });
    for (const rule of light.textMateRules) assert.ok(contrast(rgb(rule.settings.foreground), rgb('#dfdfdf')) >= 4.5);
});

test('semantic rules are owned and removed like colors', () => {
    const first = mergeManaged(
        { ...empty, semanticRules: { mine: '#111111' } },
        recolorDark({ accent: '#ff9e64' }),
        []
    );
    assert.ok(Object.keys(first.semanticRules).length > 1);
    assert.deepEqual(mergeManaged(first, null, []).semanticRules, { mine: '#111111' });
});

test('the second accent colors the workbench chrome, only when chosen', () => {
    const { colors } = recolorDark({ accent: '#a8e10c', accent2: '#ff5edb' });
    for (const key of [
        'statusBar.foreground',
        'activityBar.foreground',
        'panelTitle.activeForeground',
        'breadcrumb.foreground',
        'sideBarSectionHeader.foreground'
    ]) {
        assert.equal(colors[key], '#ff5edb', key);
    }
    assert.equal(colors['icon.foreground'], '#a8e10c');
    // Editor tabs inherit from the panel tabs' setting but keep the first accent.
    assert.equal(colors['modernTab.activeForeground'], '#ff5edb');
    assert.equal(colors['modernEditorTab.activeForeground'], '#a8e10c');
    assert.equal(recolorDark({ accent2: '#ff5edb' }).colors['modernEditorTab.activeForeground'], '#cba6f7');
    assert.equal(colors['tab.activeForeground'], '#a8e10c');
    assert.equal(recolorDark({ accent: '#a8e10c' }).colors['statusBar.foreground'], undefined);
    assert.deepEqual(secondAccentColors({ accent: '#a8e10c' }, dark), {});
});

test('the secondary sidebar title takes the accent only when the workspace chose one', () => {
    assert.match(
        buildPaletteCss({ ...palette, ownAccent: '#a8e10c' }, ':root[x]'),
        /auxiliarybar > \.title .*color: #a8e10c/
    );
    assert.doesNotMatch(buildPaletteCss(palette, ':root[x]'), /\.title/);
});

test('areas are see-through, except the ones Claude builds its panel and popups from', () => {
    const [onDark, onLight] = ['#282828', '#dfdfdf'].map(seeThroughColors);
    assert.equal(onDark['editor.background'], '#1b1b1b00');
    assert.equal(onDark['sideBar.background'], '#28282846');
    assert.equal(onLight['editor.background'], undefined);
    assert.equal(onLight['sideBar.background'], '#dfdfdfd9');
    assert.equal(onLight['panel.background'], '#00000000');
});

test('a new surface keeps see-through areas see-through, and solid themes solid', () => {
    const own = { surface: '#102040' };
    const { colors } = recolorDark(own);
    assert.equal(colors['sideBar.background'], '#10204046');
    assert.equal(colors['editor.background'], undefined);
    assert.equal(colors['panel.background'], undefined);
    const solid = recolorTheme({ ...studioDark, colors: mocha.colors }, dark, own, { ...dark, ...own }, RULES).colors;
    assert.equal(solid['editor.background'], '#102040');
    assert.equal(solid['sideBar.background'].length, 7);
});
