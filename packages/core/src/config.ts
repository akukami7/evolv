import type { EvolvPlugin } from './plugin.js';

export interface EvolvConfig {
    runtime?: 'node' | 'edge';
    plugins?: EvolvPlugin[];
    middleware?: any[]; // Defined in server package, using array here
    adapter?: any;
}

export function defineConfig(config: EvolvConfig): EvolvConfig {
    return config;
}
