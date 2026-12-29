import path from 'path';

import pkg from '../../package.json';

/** 版本号 */
export const VERSION: string = pkg.version;

/** Settings namespace for all Workbench Studio configuration. */
export const CONFIG_NAMESPACE = 'workbenchStudio';

/** Subkey under CONFIG_NAMESPACE for the backgrounds feature module. */
export const BACKGROUNDS_KEY = 'backgrounds';

/** Subkey under CONFIG_NAMESPACE for the typography feature module. */
export const TYPOGRAPHY_KEY = 'typography';

/** Subkey under CONFIG_NAMESPACE for the surface-opacity (theme transparency) feature. */
export const SURFACE_OPACITY_KEY = 'surfaceOpacity';

/** Subkeys under CONFIG_NAMESPACE for the palette feature. */
export const PALETTE_KEY = 'palette';
export const PALETTE_STAMP_KEY = 'paletteStamp';

/** Subkey under CONFIG_NAMESPACE for the raw CSS injection feature. */
export const CUSTOM_CSS_KEY = 'css';

/** Subkey under CONFIG_NAMESPACE for the file-path-based CSS injection feature. */
export const CUSTOM_CSS_FILES_KEY = 'cssFiles';

/** 版本标识 */
export const BACKGROUND_VER = 'workbenchStudio.ver';

/** 文件编码 */
export const ENCODING = 'utf-8';

/** 发布者 */
export const PUBLISHER: string = pkg.publisher;

/** 扩展名 */
export const EXTENSION_NAME: string = pkg.name;

/** 扩展ID */
export const EXTENSION_ID = `${PUBLISHER}.${EXTENSION_NAME}`;

/** 版本临时文件，存放js路径、标识初次安装 */
export const TOUCH_JSFILE_PATH = path.join(__dirname, `../../vscb.${VERSION}.js.touch`);

/**
 * Extension install root (e.g. ~/.vscode/extensions/eno.background-eno-fork-2.0.10).
 * Files placed here are servable to the workbench renderer via vscode-file://
 * for stylesheet links — unlike arbitrary user-home paths, which the protocol
 * handler refuses for <link rel=stylesheet>.
 */
export const EXTENSION_DIR = path.join(__dirname, '../..');

/** State file used by the workspace-aware fullscreen runtime loader. */
export const STATE_CSS_PATH = path.join(EXTENSION_DIR, 'runtime-state.css');
export const STATE_JSON_PATH = path.join(EXTENSION_DIR, 'runtime-state.json');
