import vscode, { ConfigurationTarget, l10n } from 'vscode';

import { CONFIG_NAMESPACE, PALETTE_KEY, PALETTE_STAMP_KEY } from '../../utils/constants';
import { effectivePalette, studioTheme } from './active';
import { derive, IDerived, IPalette, seeThroughColors } from './derive';
import { mergeManaged } from './managed';
import { RULES } from './rules';
import { findAccent, recolorTheme, secondAccentColors } from './swap';
import { activeThemeFile } from './themeFile';

/** Key-order-insensitive: VSCode may hand settings objects back reordered. */
function same(a: unknown, b: unknown): boolean {
    const sorted = (_: string, v: unknown): unknown =>
        v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v;
    return JSON.stringify(a, sorted) === JSON.stringify(b, sorted);
}

/** What has to change in the active theme to get this workspace's palette. */
function recolor(own: IPalette): IDerived {
    const full = effectivePalette(own);
    const known = studioTheme();
    if (known && !known.base) {
        const wanted = derive(full, RULES);
        const theme = derive(known, RULES);
        Object.assign(wanted.colors, seeThroughColors(full.surface!));
        Object.assign(theme.colors, seeThroughColors(known.surface));
        const themeRules = new Map(theme.textMateRules.map(r => [r.scope, r]));
        return {
            colors: Object.fromEntries(
                Object.entries({
                    ...wanted.colors,
                    ...secondAccentColors(own, full, wanted.colors['tab.activeForeground'])
                }).filter(([key, value]) => theme.colors[key] !== value)
            ),
            textMateRules: wanted.textMateRules.filter(r => !same(r, themeRules.get(r.scope)))
        };
    }
    const file = activeThemeFile();
    if (!file) throw new Error(l10n.t("can't read the current theme, so its colors can't be changed."));
    const accent = known?.accent || findAccent(file);
    if (own.accent && !accent) throw new Error(l10n.t('the current theme has no accent color to change.'));
    return recolorTheme(file, { accent, accent2: known?.accent2 }, own, full, RULES);
}

/**
 * Keeps the generated colors in a workspace's settings in step with that
 * workspace's palette. Does nothing unless the workspace sets a core color of
 * its own (or once did): otherwise the selected theme supplies everything.
 */
export class PaletteSync {
    private queue: Promise<void> = Promise.resolve();

    /** Serialized: overlapping config events must not interleave their writes. */
    public sync(): Promise<void> {
        this.queue = this.queue
            .then(() => this.doSync())
            .catch(ex => {
                vscode.window.showErrorMessage(
                    l10n.t('Workbench Studio palette: {message}', { message: (ex as Error).message })
                );
            });
        return this.queue;
    }

    private async doSync(): Promise<void> {
        const root = vscode.workspace.getConfiguration();
        const studio = vscode.workspace.getConfiguration(CONFIG_NAMESPACE);
        // Not gated on `enabled`: these are native VSCode colors and need no patch.
        if (!vscode.workspace.workspaceFolders?.length) return;

        const own = studio.inspect<IPalette>(PALETTE_KEY)?.workspaceValue;
        const hasOwnColors = !!own && !!(own.surface || own.accent || own.accent2);
        const stamp = studio.inspect<string>(PALETTE_STAMP_KEY)?.workspaceValue || '';
        if (!hasOwnColors && !stamp) return;

        const colorsNow = root.inspect<Record<string, unknown>>('workbench.colorCustomizations');
        const tokensNow = root.inspect<any>('editor.tokenColorCustomizations');
        const semanticNow = root.inspect<any>('editor.semanticTokenColorCustomizations');
        const current = {
            colors: colorsNow?.workspaceValue || {},
            textMateRules: tokensNow?.workspaceValue?.textMateRules,
            semanticRules: semanticNow?.workspaceValue?.rules || {},
            stamp
        };
        const next = mergeManaged(
            current,
            hasOwnColors ? recolor(studio.get<IPalette>(PALETTE_KEY) || {}) : null,
            tokensNow?.globalValue?.textMateRules || []
        );

        const put = async (key: string, before: unknown, after: Record<string, unknown>): Promise<void> => {
            if (same(before || {}, after)) return;
            const value = Object.keys(after).length ? after : undefined;
            await root.update(key, value, ConfigurationTarget.Workspace);
        };
        await put('workbench.colorCustomizations', colorsNow?.workspaceValue, next.colors);

        const { textMateRules: _old, ...otherTokens } = tokensNow?.workspaceValue || {};
        await put('editor.tokenColorCustomizations', tokensNow?.workspaceValue, {
            ...otherTokens,
            ...(next.textMateRules ? { textMateRules: next.textMateRules } : {})
        });
        const { rules: _rules, ...otherSemantic } = semanticNow?.workspaceValue || {};
        await put('editor.semanticTokenColorCustomizations', semanticNow?.workspaceValue, {
            ...otherSemantic,
            ...(Object.keys(next.semanticRules).length ? { rules: next.semanticRules } : {})
        });
        if (next.stamp !== stamp) {
            await studio.update(PALETTE_STAMP_KEY, next.stamp || undefined, ConfigurationTarget.Workspace);
        }
    }
}
