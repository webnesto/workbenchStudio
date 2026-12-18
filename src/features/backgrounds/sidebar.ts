import { css } from '../../core/patches/base';
import { ThemePatchGenerator } from '../../core/patches/theme';
import { FullscreenPatchGenerator, FullscreenPatchGeneratorConfig } from './fullscreen';
import { BG_LAYER_CLASS, buildSectionLoaderScript } from './section-loader';

export class SidebarPatchGeneratorConfig extends FullscreenPatchGeneratorConfig {}

export class SidebarPatchGenerator extends FullscreenPatchGenerator<SidebarPatchGeneratorConfig> {
    protected cssvariable = '--background-sidebar-img';
}

/**
 * Workspace-aware sidebar generator (Phase 2B).
 *
 * Uses CSS-variable-driven scaffold + runtime loader (via the shared
 * buildSectionLoaderScript helper). Reads workspaces[key].sidebar from the
 * extension's runtime-state.css file. Per-window per-workspace correct.
 */
export class WorkspaceAwareSidebarPatchGenerator extends SidebarPatchGenerator {
    protected imageRequired = false;

    protected getStyle(): string {
        // Surface opacity. The part id lifts specificity above VS Code 1.148
        // Modern UI's !important fills on the part (0,4,0) and its pane cards
        // (up to 0,5,0). Pane rules are .modern-ui-scoped like VS Code's own.
        return css`
            .split-view-view > #workbench\\.parts\\.sidebar,
            .split-view-view > #workbench\\.parts\\.sidebar > .content,
            .modern-ui #workbench\\.parts\\.sidebar .monaco-pane-view .pane,
            .modern-ui #workbench\\.parts\\.sidebar .monaco-pane-view .pane > .pane-header {
                background-color: color-mix(
                    in srgb,
                    var(--vscode-sideBar-background) calc(var(--bg-surface-sidebar-opacity, 1) * 100%),
                    transparent
                ) !important;
            }
            .split-view-view > .part.sidebar > .${BG_LAYER_CLASS} {
                position: absolute;
                width: 100%;
                height: 100%;
                top: 0;
                left: 0;
                z-index: var(--bg-sb-z-index, 99);
                background-position: var(--bg-sb-position, center);
                background-repeat: no-repeat;
                background-size: var(--bg-sb-size, cover);
                pointer-events: none;
                opacity: var(--bg-sb-opacity, 0.1);
                transition: 1s;
                mix-blend-mode: var(--bg-sb-blend, var(${ThemePatchGenerator.cssMixBlendMode}));
                background-image: var(${this.cssvariable});
            }
        `;
    }

    protected getScript(): string {
        return buildSectionLoaderScript({ sectionName: 'sidebar' });
    }
}
