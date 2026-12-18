import { css } from '../../core/patches/base';
import { ThemePatchGenerator } from '../../core/patches/theme';
import { FullscreenPatchGenerator, FullscreenPatchGeneratorConfig } from './fullscreen';
import { BG_LAYER_CLASS, buildSectionLoaderScript } from './section-loader';

export class PanelPatchGeneratorConfig extends FullscreenPatchGeneratorConfig {}

export class PanelPatchGenerator extends FullscreenPatchGenerator<PanelPatchGeneratorConfig> {
    protected cssvariable = '--background-panel-img';
}

/**
 * Workspace-aware panel generator (Phase 2B).
 */
export class WorkspaceAwarePanelPatchGenerator extends PanelPatchGenerator {
    protected imageRequired = false;

    protected getStyle(): string {
        // Surface opacity. The part id lifts specificity above VS Code 1.148
        // Modern UI's !important fills on the part (0,4,0) and its pane cards
        // (up to 0,5,0). Pane rules are .modern-ui-scoped like VS Code's own.
        return css`
            .split-view-view > #workbench\\.parts\\.panel,
            .split-view-view > #workbench\\.parts\\.panel > .content,
            .modern-ui #workbench\\.parts\\.panel .monaco-pane-view .pane,
            .modern-ui #workbench\\.parts\\.panel .monaco-pane-view .pane > .pane-header {
                background-color: color-mix(
                    in srgb,
                    var(--vscode-panel-background) calc(var(--bg-surface-panel-opacity, 1) * 100%),
                    transparent
                ) !important;
            }
            .split-view-view > .part.panel > .${BG_LAYER_CLASS} {
                position: absolute;
                width: 100%;
                height: 100%;
                top: 0;
                left: 0;
                z-index: var(--bg-pn-z-index, 99);
                background-position: var(--bg-pn-position, center);
                background-repeat: no-repeat;
                background-size: var(--bg-pn-size, cover);
                pointer-events: none;
                opacity: var(--bg-pn-opacity, 0.1);
                transition: 1s;
                mix-blend-mode: var(--bg-pn-blend, var(${ThemePatchGenerator.cssMixBlendMode}));
                background-image: var(${this.cssvariable});
            }
        `;
    }

    protected getScript(): string {
        return buildSectionLoaderScript({ sectionName: 'panel' });
    }
}
