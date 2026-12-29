import fs from 'fs';
import path from 'path';

import vscode from 'vscode';

import { IThemeFile } from './swap';

/** Theme files may contain comments and trailing commas. Strings are matched first so they stay intact. */
export function parseJsonc(text: string): any {
    const keepStrings = (match: string): string => (match.startsWith('"') ? match : '');
    const bare = text.replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g, keepStrings);
    return JSON.parse(bare.replace(/"(?:\\.|[^"\\])*"|,(?=\s*[}\]])/g, keepStrings));
}

function read(file: string): IThemeFile {
    const raw = parseJsonc(fs.readFileSync(file, 'utf-8'));
    const parent = raw.include ? read(path.join(path.dirname(file), raw.include)) : undefined;
    return {
        colors: { ...parent?.colors, ...raw.colors },
        tokenColors: [...(parent?.tokenColors || []), ...(Array.isArray(raw.tokenColors) ? raw.tokenColors : [])],
        semanticTokenColors: { ...parent?.semanticTokenColors, ...raw.semanticTokenColors }
    };
}

/** The selected theme's own file, whichever extension it comes from. */
export function activeThemeFile(): IThemeFile | undefined {
    const name = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme');
    for (const extension of vscode.extensions.all) {
        const themes: any[] = extension.packageJSON?.contributes?.themes || [];
        const theme = themes.find(t => (t.id || t.label) === name);
        if (!theme) continue;
        try {
            return read(path.join(extension.extensionPath, theme.path));
        } catch (ex) {
            console.error('workbench-studio: cannot read theme', name, ex);
            return undefined;
        }
    }
    return undefined;
}
