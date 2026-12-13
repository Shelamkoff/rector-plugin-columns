import type {} from './locale/keys.js'
/**
 * Create the immutable Columns v2 definition with stable column identities.
 * @param {{injectStyles?: boolean, css?: string}} [config]
 * @returns {import('@shelamkoff/rector-model/plugin-kit/types').BlockPluginDefinition<{layout:string,columns:Array<{id:string,content:string}>}>}
 */
export function createColumnsPlugin(config?: {
    injectStyles?: boolean;
    css?: string;
}): import("@shelamkoff/rector-model/plugin-kit/types.js").BlockPluginDefinition<{
    layout: string;
    columns: Array<{
        id: string;
        content: string;
    }>;
}>;
