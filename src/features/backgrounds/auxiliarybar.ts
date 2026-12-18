import { css } from '../../core/patches/base';
import { ThemePatchGenerator } from '../../core/patches/theme';
import { FullscreenPatchGenerator, FullscreenPatchGeneratorConfig } from './fullscreen';
import { BG_LAYER_CLASS, buildSectionLoaderScript } from './section-loader';

export class AuxiliarybarPatchGeneratorConfig extends FullscreenPatchGeneratorConfig {}

export class AuxiliarybarPatchGenerator extends FullscreenPatchGenerator<AuxiliarybarPatchGeneratorConfig> {
    protected cssvariable = '--background-auxiliarybar-img';
}

/**
 * Workspace-aware auxiliarybar generator (Phase 2B).
 */
export class WorkspaceAwareAuxiliarybarPatchGenerator extends AuxiliarybarPatchGenerator {
    protected imageRequired = false;

    protected getStyle(): string {
        // Surface opacity. The part id lifts specificity above VS Code 1.148
        // Modern UI's !important fills on the part (0,4,0) and its pane cards
        // (up to 0,5,0). Pane rules are .modern-ui-scoped like VS Code's own.
        // VS Code paints the auxbar with sideBar.background — there is no
        // auxiliaryBar.background token, so var() on it made this invalid.
        return css`
            .split-view-view > #workbench\\.parts\\.auxiliarybar,
            .split-view-view > #workbench\\.parts\\.auxiliarybar > .content,
            .modern-ui #workbench\\.parts\\.auxiliarybar .monaco-pane-view .pane,
            .modern-ui #workbench\\.parts\\.auxiliarybar .monaco-pane-view .pane > .pane-header {
                background-color: color-mix(
                    in srgb,
                    var(--vscode-sideBar-background) calc(var(--bg-surface-auxiliarybar-opacity, 1) * 100%),
                    transparent
                ) !important;
            }
            .split-view-view > .part.auxiliarybar > .${BG_LAYER_CLASS} {
                position: absolute;
                width: 100%;
                height: 100%;
                top: 0;
                left: 0;
                z-index: var(--bg-ax-z-index, 99);
                background-position: var(--bg-ax-position, center);
                background-repeat: no-repeat;
                background-size: var(--bg-ax-size, cover);
                pointer-events: none;
                opacity: var(--bg-ax-opacity, 0.1);
                transition: 1s;
                mix-blend-mode: var(--bg-ax-blend, var(${ThemePatchGenerator.cssMixBlendMode}));
                background-image: var(${this.cssvariable});
            }
        `;
    }

    protected getScript(): string {
        return buildSectionLoaderScript({ sectionName: 'auxiliarybar' });
    }
}
