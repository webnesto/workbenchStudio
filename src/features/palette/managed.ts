/**
 * Merging derived colors into a workspace's settings without touching anything
 * the user set by hand.
 *
 * Every generated entry's fingerprint is kept in one string
 * (`workbenchStudio.paletteStamp`). An existing entry is ours only if its
 * current key+value is in the stamp; anything else, including a generated color
 * the user later edited, is theirs and is left alone. The stamp sits in the
 * workspace file, so ownership survives syncing to another machine.
 */
import { IDerived, ITextMateRule } from './derive';

export interface IWorkspaceColors {
    colors: Record<string, unknown>;
    textMateRules?: ITextMateRule[];
    semanticRules: Record<string, unknown>;
    stamp: string;
}

function fingerprint(text: string): string {
    let h = 0x811c9dc5; // FNV-1a
    for (let i = 0; i < text.length; i++) {
        h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
}

const colorPrint = (key: string, value: unknown): string => fingerprint(`${key}=${JSON.stringify(value)}`);
const rulesPrint = (rules: ITextMateRule[]): string =>
    fingerprint(
        'textMateRules=' +
            rules.map(r => [r.scope, r.settings?.foreground, r.settings?.fontStyle ?? ''].join('|')).join(';')
    );

/**
 * @param current  what the workspace file holds now
 * @param derived  fresh output, or null when the workspace has no palette of its own (removes ours)
 * @param globalRules  user-level textMateRules; a workspace array replaces them
 *                     wholesale, so the ones we don't derive are carried over
 */
export function mergeManaged(
    current: IWorkspaceColors,
    derived: IDerived | null,
    globalRules: ITextMateRule[]
): IWorkspaceColors {
    const owned = new Set(current.stamp.split(' ').filter(Boolean));
    const prints: string[] = [];
    /** Theirs first, then ours for whatever they haven't set. */
    const mergeMap = (
        now: Record<string, unknown>,
        fresh: Record<string, string> = {},
        prefix = ''
    ): Record<string, unknown> => {
        const out: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(now)) {
            if (!owned.has(colorPrint(prefix + key, value))) out[key] = value;
        }
        for (const [key, value] of Object.entries(fresh)) {
            if (key in out) continue;
            out[key] = value;
            prints.push(colorPrint(prefix + key, value));
        }
        return out;
    };
    const colors = mergeMap(current.colors, derived?.colors);
    const semanticRules = mergeMap(current.semanticRules, derived?.semanticRules, 'semantic:');

    const rulesAreOurs = !current.textMateRules || owned.has(rulesPrint(current.textMateRules));
    let textMateRules = rulesAreOurs ? undefined : current.textMateRules;
    if (rulesAreOurs && derived && derived.textMateRules.length) {
        const scopes = new Set(derived.textMateRules.map(r => r.scope));
        textMateRules = [...derived.textMateRules, ...globalRules.filter(r => !scopes.has(r.scope))];
        prints.push(rulesPrint(textMateRules));
    }
    return { colors, textMateRules, semanticRules, stamp: prints.join(' ') };
}
