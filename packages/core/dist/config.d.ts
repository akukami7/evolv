import type { EvolvPlugin } from './plugin.js';
export interface EvolvConfig {
    runtime?: 'node' | 'edge';
    plugins?: EvolvPlugin[];
    middleware?: any[];
    adapter?: any;
}
export declare function defineConfig(config: EvolvConfig): EvolvConfig;
//# sourceMappingURL=config.d.ts.map