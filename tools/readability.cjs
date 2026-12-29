// Readability check for a derived theme: every text color against what it sits on.
const { contrast } = require('../out/features/palette/derive.js');

const MIN = 4.5;
// Hand-picked heading colors (a palette's `fixed`) are kept exact down to this.
const MIN_FIXED_HEADING = 3;

// Foreground keys that aren't text, or that are dark by definition (ANSI black).
const NOT_TEXT = new Set(['editorRuler.foreground', 'editorWhitespace.foreground', 'textSeparator.foreground']);

// Text that doesn't sit directly on the surface. Anything else is checked against it.
const ON = {
    'button.foreground': ['button.background', 'button.hoverBackground'],
    'button.secondaryForeground': ['button.secondaryBackground', 'button.secondaryHoverBackground'],
    'extensionButton.prominentForeground': [
        'extensionButton.prominentBackground',
        'extensionButton.prominentHoverBackground'
    ],
    'statusBarItem.remoteForeground': ['statusBarItem.remoteBackground'],
    'badge.foreground': ['badge.background'],
    'activityBarBadge.foreground': ['activityBarBadge.background'],
    'input.foreground': ['input.background'],
    'dropdown.foreground': ['dropdown.background'],
    'menu.selectionForeground': ['menu.selectionBackground'],
    'list.activeSelectionForeground': ['list.activeSelectionBackground'],
    'editorSuggestWidget.selectedForeground': ['editorSuggestWidget.selectedBackground'],
    'sideBarSectionHeader.foreground': ['sideBarSectionHeader.background'],
    'titleBar.activeForeground': ['titleBar.activeBackground'],
    'statusBar.debuggingForeground': ['statusBar.debuggingBackground'],
    'inputValidation.errorForeground': ['inputValidation.errorBackground'],
    'inputValidation.warningForeground': ['inputValidation.warningBackground']
};

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
const alpha = hex => (hex.length === 9 ? parseInt(hex.slice(7), 16) / 255 : 1);
/** The color as seen: composited over `under`. */
const flatten = (hex, under) => rgb(hex).map((v, i) => Math.round(under[i] + (v - under[i]) * alpha(hex)));

exports.unreadable = function unreadable(palette, { colors, textMateRules }) {
    const surface = rgb(palette.surface);
    const problems = [];
    const check = (name, hex, where, bg, min = MIN) => {
        const ratio = contrast(flatten(hex, bg), bg);
        if (ratio < min) problems.push(`${name} ${hex} is ${ratio.toFixed(2)}:1 on ${where} (needs ${min})`);
    };
    for (const [key, hex] of Object.entries(colors)) {
        const isText = /foreground\d?$/i.test(key) || (/^terminal\.ansi/.test(key) && key !== 'terminal.ansiBlack');
        if (!isText || NOT_TEXT.has(key)) continue;
        for (const bgKey of ON[key] || []) check(key, hex, bgKey, flatten(colors[bgKey], surface));
        if (!ON[key]) check(key, hex, 'surface', surface);
    }
    for (const { scope, settings } of textMateRules) {
        const heading = /^heading\.(\d)/.exec(scope);
        const picked = heading && palette.fixed && `heading${heading[1]}` in palette.fixed;
        check(scope, settings.foreground, 'surface', surface, picked ? MIN_FIXED_HEADING : MIN);
    }
    return problems;
};
