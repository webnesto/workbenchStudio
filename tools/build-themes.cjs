// Generates themes/*.json and package.json's contributes.themes from the palettes
// and rules in src/features/palette. Exits non-zero if any text is hard to read.
const fs = require('node:fs');
const path = require('node:path');

const { derive, seeThroughColors } = require('../out/features/palette/derive.js');
const { PALETTES } = require('../out/features/palette/palettes.js');
const { RULES } = require('../out/features/palette/rules.js');
const { unreadable } = require('./readability.cjs');

const ROOT = path.join(__dirname, '..');
const themes = [];

function fromRules(palette) {
    const { colors, textMateRules } = derive(palette, RULES);
    return { colors: { ...colors, ...seeThroughColors(palette.surface) }, tokenColors: textMateRules };
}

function fromBase(palette) {
    const base = JSON.parse(fs.readFileSync(path.join(ROOT, 'themes/base', palette.base), 'utf8'));
    const headings = [1, 2, 3, 4, 5, 6]
        .filter(n => palette.fixed?.[`heading${n}`])
        .map(n => ({
            scope: `heading.${n} entity.name.section.markdown`,
            settings: { foreground: palette.fixed[`heading${n}`], ...(n < 3 ? { fontStyle: 'bold' } : {}) }
        }));
    return {
        colors: { ...base.colors, ...palette.overrides, ...seeThroughColors(palette.surface) },
        tokenColors: [...base.tokenColors, ...headings],
        semanticTokenColors: base.semanticTokenColors
    };
}

let failed = false;

for (const palette of PALETTES) {
    // A theme with a base is someone's finished design: shipped as is, not judged.
    const { colors, tokenColors, semanticTokenColors } = palette.base ? fromBase(palette) : fromRules(palette);
    for (const problem of palette.base ? [] : unreadable(palette, { colors, textMateRules: tokenColors })) {
        failed = true;
        console.error(`${palette.name}: ${problem}`);
    }
    const file = `./themes/${palette.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
    const theme = {
        name: palette.name,
        type: palette.type,
        semanticHighlighting: true,
        semanticTokenColors,
        colors,
        tokenColors
    };
    fs.writeFileSync(path.join(ROOT, file), JSON.stringify(theme, null, 2) + '\n');
    themes.push({
        id: palette.name,
        label: palette.name,
        uiTheme: palette.type === 'light' ? 'vs' : 'vs-dark',
        path: file
    });
    console.log(`${palette.name}: ${Object.keys(colors).length} colors, ${tokenColors.length} code rules`);
}

const pkgPath = path.join(ROOT, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
if (JSON.stringify(pkg.contributes.themes) !== JSON.stringify(themes)) {
    pkg.contributes.themes = themes;
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
}
process.exit(failed ? 1 : 0);
