/**
 * How every color derives from a palette. Used to generate the shipped themes
 * and to recolor single workspaces, so both always agree.
 *
 * `min` is a contrast ratio against the surface: the color is moved toward
 * black or white until it reaches it. Anything used as text needs one.
 */
import { IColorRule, IPaletteRules, ITokenColorRule } from './derive';

type TOptions = Omit<IColorRule, 'from'>;
type TGroup = [IColorRule, string[]];

const TEXT = 4.5;
const CODE = 5.5;

const c = (from: string, options: TOptions = {}): IColorRule => ({ from, ...options });
const ink = (from: string, options: TOptions = {}): IColorRule => ({ from, min: TEXT, ...options });

const line = c('surface', { mix: ['text', 0.25] });
const raised = c('surface', { mix: ['text', 0.1] });
const clear = c('surface', { alpha: 0 });
const dim = ink('text', { mix: ['surface', 0.3] });
const faint = ink('text', { mix: ['surface', 0.45] });

const UI: TGroup[] = [
    // Text
    [
        ink('text'),
        [
            'foreground',
            'editor.foreground',
            'sideBar.foreground',
            'sideBarSectionHeader.foreground',
            'terminal.foreground',
            'statusBar.foreground',
            'statusBar.noFolderForeground',
            'titleBar.activeForeground',
            'editorWidget.foreground',
            'editorHoverWidget.foreground',
            'editorSuggestWidget.foreground',
            'editorSuggestWidget.selectedForeground',
            'quickInput.foreground',
            'quickInputList.focusForeground',
            'menu.foreground',
            'menu.selectionForeground',
            'menubar.selectionForeground',
            'notifications.foreground',
            'notificationCenterHeader.foreground',
            'input.foreground',
            'dropdown.foreground',
            'checkbox.foreground',
            'button.secondaryForeground',
            'panelTitle.activeForeground',
            'list.activeSelectionForeground',
            'list.inactiveSelectionForeground',
            'list.focusForeground',
            'list.hoverForeground',
            'breadcrumb.focusForeground',
            'breadcrumb.activeSelectionForeground',
            'editorLineNumber.activeForeground',
            'settings.headerForeground',
            'settings.textInputForeground',
            'settings.numberInputForeground',
            'settings.dropdownForeground',
            'settings.checkboxForeground',
            'peekViewResult.fileForeground',
            'peekViewResult.selectionForeground',
            'peekViewTitleLabel.foreground',
            'commandCenter.foreground',
            'commandCenter.activeForeground',
            'icon.foreground',
            'keybindingLabel.foreground',
            'banner.foreground'
        ]
    ],
    [
        dim,
        [
            'descriptionForeground',
            'panelTitle.inactiveForeground',
            'breadcrumb.foreground',
            'peekViewTitleDescription.foreground',
            'peekViewResult.lineForeground',
            'titleBar.inactiveForeground',
            'gitDecoration.submoduleResourceForeground'
        ]
    ],
    [
        faint,
        [
            'tab.inactiveForeground',
            'tab.unfocusedInactiveForeground',
            'activityBar.inactiveForeground',
            'activityBarTop.inactiveForeground',
            'editorLineNumber.foreground',
            'input.placeholderForeground',
            'editorCodeLens.foreground',
            'editorInlayHint.foreground',
            'editorGhostText.foreground',
            'disabledForeground',
            'gitDecoration.ignoredResourceForeground',
            'list.deemphasizedForeground'
        ]
    ],
    [
        ink('accent'),
        [
            'sideBarTitle.foreground',
            'textLink.foreground',
            'editorLink.activeForeground',
            'tab.activeForeground',
            'tab.hoverForeground',
            'tab.unfocusedActiveForeground',
            'activityBar.foreground',
            'activityBarTop.foreground',
            'list.highlightForeground',
            'list.focusHighlightForeground',
            'editorSuggestWidget.highlightForeground',
            'pickerGroup.foreground',
            'notificationLink.foreground',
            'statusBarItem.prominentForeground',
            'inputOption.activeForeground',
            'symbolIcon.keywordForeground',
            'symbolIcon.moduleForeground'
        ]
    ],
    [ink('accent2'), ['textLink.activeForeground', 'textPreformat.foreground', 'symbolIcon.stringForeground']],
    [c('onAccent'), ['button.foreground', 'statusBarItem.remoteForeground', 'extensionButton.prominentForeground']],
    [c('onAccent2'), ['badge.foreground', 'activityBarBadge.foreground']],

    // Areas. User settings may clear these so images show; palette.opacity tints them.
    [
        c('surface'),
        ['editor.background', 'editorPane.background', 'editorGroup.emptyBackground', 'tab.activeBackground']
    ],
    [
        c('surface', { mix: ['shade', 0.15] }),
        [
            'sideBar.background',
            'panel.background',
            'activityBar.background',
            'statusBar.background',
            'statusBar.noFolderBackground',
            'tab.inactiveBackground'
        ]
    ],
    [c('surface', { mix: ['shade', 0.4] }), ['titleBar.activeBackground', 'titleBar.inactiveBackground']],

    // See-through strips over the areas
    [c('surface', { mix: ['shade', 0.8], alpha: 0.67 }), ['sideBarSectionHeader.background']],
    [c('surface', { mix: ['text', 0.08], alpha: 0.23 }), ['sideBarTitle.background']],
    [c('surface', { alpha: 0.88 }), ['sideBarStickyScroll.background', 'panelStickyScroll.background']],
    [
        c('surface', { mix: ['text', 0.1], alpha: 0.88 }),
        ['editorStickyScroll.background', 'terminalStickyScroll.background']
    ],
    [c('surface', { mix: ['shade', 0.8], alpha: 0.25 }), ['editorGroupHeader.tabsBackground']],

    // Popups, inputs
    [
        c('surface'),
        [
            'editorWidget.background',
            'editorHoverWidget.background',
            'editorSuggestWidget.background',
            'quickInput.background',
            'menu.background',
            'notifications.background',
            'notificationCenterHeader.background',
            'peekViewEditor.background',
            'peekViewResult.background',
            'peekViewTitle.background',
            'dropdown.listBackground',
            'debugToolBar.background',
            'banner.background'
        ]
    ],
    [
        raised,
        [
            'input.background',
            'dropdown.background',
            'checkbox.background',
            'settings.textInputBackground',
            'settings.numberInputBackground',
            'settings.dropdownBackground',
            'settings.checkboxBackground',
            'editorHoverWidget.statusBarBackground',
            'keybindingLabel.background',
            'textCodeBlock.background',
            'textBlockQuote.background',
            'textPreformat.background',
            'commandCenter.background'
        ]
    ],
    [
        c('accent'),
        [
            'button.background',
            'progressBar.background',
            'statusBarItem.remoteBackground',
            'extensionButton.prominentBackground'
        ]
    ],
    [c('accent', { mix: ['text', 0.1] }), ['button.hoverBackground', 'extensionButton.prominentHoverBackground']],
    [c('accent2'), ['badge.background', 'activityBarBadge.background']],
    [c('surface', { mix: ['text', 0.18] }), ['button.secondaryBackground', 'commandCenter.activeBackground']],
    [line, ['button.secondaryHoverBackground']],

    // Lines
    [
        line,
        [
            'panel.border',
            'editorGroup.border',
            'widget.border',
            'dropdown.border',
            'menu.separatorBackground',
            'editorWidget.border',
            'editorHoverWidget.border',
            'editorSuggestWidget.border',
            'input.border',
            'checkbox.border',
            'notifications.border',
            'settings.dropdownBorder',
            'settings.textInputBorder',
            'editorIndentGuide.activeBackground1',
            'editorRuler.foreground',
            'tree.indentGuidesStroke',
            'textSeparator.foreground',
            'commandCenter.border',
            'keybindingLabel.border',
            'keybindingLabel.bottomBorder',
            'pickerGroup.border',
            'terminal.border'
        ]
    ],
    [
        c('surface', { mix: ['text', 0.13] }),
        [
            'tab.border',
            'editorIndentGuide.background1',
            'sideBarSectionHeader.border',
            'editorWhitespace.foreground',
            'tree.inactiveIndentGuidesStroke'
        ]
    ],
    [
        clear,
        ['editorGroupHeader.tabsBorder', 'sideBar.border', 'activityBar.border', 'statusBar.border', 'titleBar.border']
    ],
    [
        ink('accent'),
        [
            'focusBorder',
            'tab.activeBorderTop',
            'panelTitle.activeBorder',
            'activityBar.activeBorder',
            'activityBarTop.activeBorder',
            'editorCursor.foreground',
            'terminalCursor.foreground',
            'inputOption.activeBorder',
            'peekView.border',
            'sash.hoverBorder',
            'textBlockQuote.border',
            'notebook.focusedCellBorder'
        ]
    ],
    [c('accent', { alpha: 0.3 }), ['tab.unfocusedActiveBorderTop', 'inputOption.activeBackground']],

    // Selection and hover
    [
        c('accent2', { alpha: 0.25 }),
        [
            'editor.selectionBackground',
            'terminal.selectionBackground',
            'list.activeSelectionBackground',
            'menu.selectionBackground',
            'editorSuggestWidget.selectedBackground',
            'quickInputList.focusBackground',
            'peekViewResult.selectionBackground',
            'selection.background',
            'menubar.selectionBackground'
        ]
    ],
    [
        c('accent2', { alpha: 0.15 }),
        [
            'editor.selectionHighlightBackground',
            'editor.inactiveSelectionBackground',
            'list.inactiveSelectionBackground',
            'list.focusBackground',
            'editor.wordHighlightBackground',
            'editorBracketMatch.background'
        ]
    ],
    [
        c('accent', { alpha: 0.2 }),
        [
            'editor.wordHighlightStrongBackground',
            'list.dropBackground',
            'editorGroup.dropBackground',
            'sideBar.dropBackground',
            'terminal.dropBackground',
            'editor.snippetTabstopHighlightBackground'
        ]
    ],
    [ink('accent2'), ['editorBracketMatch.border']],
    [c('yellow', { alpha: 0.4 }), ['editor.findMatchBackground', 'terminal.findMatchBackground']],
    [
        c('yellow', { alpha: 0.2 }),
        [
            'editor.findMatchHighlightBackground',
            'terminal.findMatchHighlightBackground',
            'peekViewEditor.matchHighlightBackground',
            'peekViewResult.matchHighlightBackground'
        ]
    ],
    [
        c('text', { alpha: 0.08 }),
        [
            'editor.lineHighlightBackground',
            'list.hoverBackground',
            'toolbar.hoverBackground',
            'tab.hoverBackground',
            'statusBarItem.hoverBackground',
            'editor.rangeHighlightBackground',
            'editorStickyScrollHover.background'
        ]
    ],
    [c('text', { alpha: 0.2 }), ['scrollbarSlider.background']],
    [c('text', { alpha: 0.35 }), ['scrollbarSlider.hoverBackground']],
    [c('accent', { alpha: 0.4 }), ['scrollbarSlider.activeBackground']],

    // Status hues: fixed meaning, tuned to the surface
    [
        ink('red'),
        [
            'errorForeground',
            'editorError.foreground',
            'list.errorForeground',
            'gitDecoration.deletedResourceForeground',
            'gitDecoration.stageDeletedResourceForeground',
            'notificationsErrorIcon.foreground',
            'problemsErrorIcon.foreground',
            'debugIcon.breakpointForeground',
            'testing.iconFailed',
            'editorGutter.deletedBackground',
            'statusBarItem.errorForeground',
            'terminal.ansiRed',
            'terminal.ansiBrightRed'
        ]
    ],
    [
        ink('orange'),
        [
            'editorWarning.foreground',
            'list.warningForeground',
            'notificationsWarningIcon.foreground',
            'problemsWarningIcon.foreground',
            'gitDecoration.conflictingResourceForeground',
            'statusBarItem.warningForeground'
        ]
    ],
    [
        ink('yellow'),
        [
            'gitDecoration.modifiedResourceForeground',
            'gitDecoration.stageModifiedResourceForeground',
            'editorGutter.modifiedBackground',
            'terminal.ansiYellow',
            'terminal.ansiBrightYellow',
            'editorLightBulb.foreground',
            'symbolIcon.classForeground'
        ]
    ],
    [
        ink('green'),
        [
            'gitDecoration.addedResourceForeground',
            'gitDecoration.untrackedResourceForeground',
            'gitDecoration.renamedResourceForeground',
            'editorGutter.addedBackground',
            'testing.iconPassed',
            'terminal.ansiGreen',
            'terminal.ansiBrightGreen',
            'debugIcon.startForeground'
        ]
    ],
    [
        ink('blue'),
        [
            'editorInfo.foreground',
            'notificationsInfoIcon.foreground',
            'problemsInfoIcon.foreground',
            'terminal.ansiBlue',
            'terminal.ansiBrightBlue',
            'symbolIcon.functionForeground',
            'symbolIcon.methodForeground'
        ]
    ],
    [ink('magenta'), ['terminal.ansiMagenta', 'terminal.ansiBrightMagenta']],
    [ink('cyan'), ['terminal.ansiCyan', 'terminal.ansiBrightCyan', 'editorHint.foreground']],
    [c('black', { mix: ['text', 0.12] }), ['terminal.ansiBlack']],
    [faint, ['terminal.ansiBrightBlack']],
    [ink('text', { mix: ['surface', 0.15] }), ['terminal.ansiWhite']],
    [ink('text'), ['terminal.ansiBrightWhite']],
    [clear, ['statusBarItem.errorBackground', 'statusBarItem.warningBackground', 'statusBarItem.prominentBackground']],
    [c('orange', { mix: ['surface', 0.75] }), ['statusBar.debuggingBackground']],
    [ink('text'), ['statusBar.debuggingForeground']],
    [
        c('green', { alpha: 0.18 }),
        ['diffEditor.insertedTextBackground', 'diffEditor.insertedLineBackground', 'merge.incomingContentBackground']
    ],
    [c('red', { alpha: 0.18 }), ['diffEditor.removedTextBackground', 'diffEditor.removedLineBackground']],
    [c('blue', { alpha: 0.18 }), ['merge.currentContentBackground']],
    [c('surface', { mix: ['red', 0.15] }), ['inputValidation.errorBackground']],
    [c('surface', { mix: ['orange', 0.15] }), ['inputValidation.warningBackground']],
    [c('surface', { mix: ['blue', 0.15] }), ['inputValidation.infoBackground']],
    [
        ink('text'),
        ['inputValidation.errorForeground', 'inputValidation.warningForeground', 'inputValidation.infoForeground']
    ],
    [ink('red'), ['inputValidation.errorBorder']],
    [ink('orange'), ['inputValidation.warningBorder']],
    [ink('blue'), ['inputValidation.infoBorder']],

    // Bracket pairs
    [ink('accent'), ['editorBracketHighlight.foreground1']],
    [ink('accent2'), ['editorBracketHighlight.foreground2']],
    [ink('yellow'), ['editorBracketHighlight.foreground3']],
    [ink('blue'), ['editorBracketHighlight.foreground4']],
    [ink('orange'), ['editorBracketHighlight.foreground5']],
    [ink('green'), ['editorBracketHighlight.foreground6']],
    [ink('red'), ['editorBracketHighlight.unexpectedBracket.foreground']]
];

const code = (from: string, options: TOptions & { fontStyle?: string } = {}): ITokenColorRule => ({
    from,
    min: CODE,
    ...options
});

const CODE_COLORS: [ITokenColorRule, string[]][] = [
    [code('text'), ['source', 'text', 'variable', 'meta.embedded', 'string meta.interpolation', 'markup.table']],
    [code('punctuation'), ['punctuation', 'meta.brace', 'punctuation.definition.list.begin.markdown']],
    [
        code('accent'),
        [
            'keyword',
            'storage',
            'storage.type',
            'storage.modifier',
            'keyword.control',
            'keyword.operator.new',
            'keyword.operator.expression',
            'keyword.operator.logical.python',
            'variable.language'
        ]
    ],
    [code('string'), ['string', 'punctuation.definition.string', 'markup.inline.raw', 'markup.fenced_code.block']],
    [
        code('blue'),
        ['entity.name.function', 'support.function', 'meta.function-call.generic', 'entity.other.attribute-name.id']
    ],
    [
        code('yellow'),
        [
            'entity.name.type',
            'entity.name.class',
            'entity.other.inherited-class',
            'support.type',
            'support.class',
            'entity.name.namespace',
            'entity.other.attribute-name.class'
        ]
    ],
    [
        code('orange'),
        ['constant', 'constant.numeric', 'support.constant', 'keyword.other.unit', 'variable.other.constant']
    ],
    [
        code('magenta'),
        [
            'constant.character.escape',
            'string.regexp',
            'entity.name.function.decorator',
            'punctuation.definition.decorator'
        ]
    ],
    [code('cyan'), ['support.type.property-name.css', 'meta.object-literal.key', 'entity.name.section.group-title']],
    [
        code('blue'),
        [
            'entity.name.tag',
            'support.type.property-name.json',
            'entity.name.tag.yaml',
            'support.type.property-name.toml'
        ]
    ],
    [code('comment', { min: TEXT, fontStyle: 'italic' }), ['comment', 'punctuation.definition.comment']],
    [code('operator'), ['keyword.operator']],
    [code('language'), ['constant.language']],
    [code('parameter'), ['variable.parameter']],
    [code('attribute'), ['entity.other.attribute-name']],
    [code('red'), ['invalid', 'markup.deleted']],
    [code('green'), ['markup.inserted']],
    [code('yellow'), ['markup.changed']],
    [code('accent', { fontStyle: 'underline' }), ['markup.underline.link', 'string.other.link']],
    [code('text', { fontStyle: 'bold' }), ['markup.bold']],
    [code('text', { fontStyle: 'italic' }), ['markup.italic']],
    [code('text', { mix: ['surface', 0.2], fontStyle: 'italic' }), ['markup.quote']],
    [code('heading1', { fontStyle: 'bold' }), ['heading.1 entity.name.section.markdown', 'markup.heading']],
    [code('heading2', { fontStyle: 'bold' }), ['heading.2 entity.name.section.markdown']],
    [code('heading3'), ['heading.3 entity.name.section.markdown']],
    [code('heading4'), ['heading.4 entity.name.section.markdown']],
    [code('heading5'), ['heading.5 entity.name.section.markdown']],
    [code('heading6'), ['heading.6 entity.name.section.markdown']]
];

function expand<T>(groups: [T, string[]][]): Record<string, T> {
    const out: Record<string, T> = {};
    for (const [rule, keys] of groups) {
        for (const key of keys) {
            if (key in out) throw new Error(`palette rules: "${key}" is listed twice`);
            out[key] = rule;
        }
    }
    return out;
}

export const RULES: IPaletteRules = { colors: expand(UI), tokenColors: expand(CODE_COLORS) };
