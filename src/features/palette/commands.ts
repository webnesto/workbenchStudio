import vscode, { ConfigurationTarget, l10n, QuickPickItem, QuickPickItemKind, Uri } from 'vscode';

import { CONFIG_NAMESPACE, PALETTE_KEY } from '../../utils/constants';
import { effectivePalette } from './active';
import { IPalette } from './derive';
import { PALETTES, SWATCHES } from './palettes';

type TCore = 'surface' | 'accent' | 'accent2';
type TChoice = QuickPickItem & { value?: string; action?: 'theme' | 'custom' };

const HEX = /^#[0-9a-f]{6}$/i;

/** A small image of one or more colors, side by side. */
function swatch(...colors: string[]): Uri {
    const bars = colors.map((hex, i) => `<rect x="${i * 16}" width="16" height="16" fill="${hex}"/>`).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${colors.length * 16} 16">${bars}</svg>`;
    return Uri.parse(`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`);
}

function hasWorkspace(): boolean {
    if (vscode.workspace.workspaceFolders?.length) return true;
    vscode.window.showWarningMessage(l10n.t('Open a folder or workspace first: these colors are saved to it.'));
    return false;
}

const studio = () => vscode.workspace.getConfiguration(CONFIG_NAMESPACE);
const ownPalette = (): IPalette => studio().inspect<IPalette>(PALETTE_KEY)?.workspaceValue || {};

/** Saves the workspace's palette. Studio's settings listener then derives and writes the colors. */
async function save(palette: IPalette): Promise<void> {
    const value = Object.keys(palette).length ? palette : undefined;
    await studio().update(PALETTE_KEY, value, ConfigurationTarget.Workspace);
}

export async function chooseWorkspaceTheme(): Promise<void> {
    if (!hasWorkspace()) return;
    const workbench = vscode.workspace.getConfiguration('workbench');
    const current = workbench.get<string>('colorTheme');
    const group = (type: 'dark' | 'light', label: string): QuickPickItem[] => [
        { label, kind: QuickPickItemKind.Separator },
        ...PALETTES.filter(p => p.type === type).map(p => ({
            label: p.name,
            description: p.name === current ? l10n.t('current') : undefined,
            iconPath: swatch(p.surface, p.accent, p.accent2)
        }))
    ];
    const pick = await vscode.window.showQuickPick(
        [...group('dark', l10n.t('Dark')), ...group('light', l10n.t('Light'))],
        {
            title: l10n.t('Theme for this workspace')
        }
    );
    if (pick) await workbench.update('colorTheme', pick.label, ConfigurationTarget.Workspace);
}

/** Resolves to a hex value, null for "use the theme's", or undefined when cancelled. */
async function chooseColor(title: string, now: string): Promise<string | null | undefined> {
    const items: TChoice[] = [
        { label: l10n.t('Keep current'), description: now, iconPath: swatch(now), value: now },
        { label: l10n.t('Use the theme’s color'), action: 'theme' },
        { label: l10n.t('Enter a hex color…'), action: 'custom' },
        { label: '', kind: QuickPickItemKind.Separator },
        ...SWATCHES.map(([label, hex]) => ({ label, description: hex, iconPath: swatch(hex), value: hex }))
    ];
    const pick = await vscode.window.showQuickPick(items, { title, matchOnDescription: true });
    if (pick?.action === 'theme') return null;
    if (pick?.action !== 'custom') return pick?.value;
    return vscode.window
        .showInputBox({
            title,
            value: now,
            validateInput: text => (HEX.test(text.trim()) ? undefined : l10n.t('Use the form #rrggbb'))
        })
        .then(text => text?.trim().toLowerCase());
}

export async function chooseWorkspaceColors(): Promise<void> {
    if (!hasWorkspace()) return;
    const own = ownPalette();
    const now = effectivePalette(studio().get<IPalette>(PALETTE_KEY));
    const steps: [TCore, string][] = [
        ['accent', l10n.t('Accent: badges, icons, buttons, focus, keywords')],
        ['accent2', l10n.t('Second accent: status bar, activity bar, panel tabs, breadcrumbs, section headers')],
        ['surface', l10n.t('Surface: backgrounds and borders')]
    ];
    const next: IPalette = { ...own };
    for (const [i, [key, use]] of steps.entries()) {
        const title = `${i + 1}/${steps.length}  ${use}`;
        const current = now[key] as string;
        const chosen = await chooseColor(title, current);
        if (chosen === undefined) return; // cancelled: nothing saved
        if (chosen === null) delete next[key];
        // "Keep current" on a color that came from the theme leaves it to the theme.
        else if (chosen !== current || own[key]) next[key] = chosen;
    }
    await save(next);
}

/** Back to the theme's own colors. Opacity and hand-set colors stay. */
export async function resetWorkspaceColors(): Promise<void> {
    if (!hasWorkspace()) return;
    const { surface: _s, accent: _a, accent2: _b, ...rest } = ownPalette();
    await save(rest);
}
