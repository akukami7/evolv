import { createEdgeHandler } from '@evolv/server';
// @ts-ignore
import manifest from '../dist/server/manifest.json';
// @ts-ignore
import adapter from '@evolv/react';
// @ts-ignore
import evolvConfig from '../evolv.config.js';

export default {
    async fetch(req: Request, env: any, ctx: any) {
        // V8 Isolate entry
        const handler = createEdgeHandler(manifest, {
            adapter,
            ...evolvConfig
        });
        return handler(req, env, ctx);
    }
};
