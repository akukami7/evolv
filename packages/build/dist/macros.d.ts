import type { Plugin } from 'vite';
/**
 * Unified MVP macros plugin for Evolv.
 *
 * Removals:
 * - Removes `defineLoad(...)` and `defineAction(...)` wrappers, keeping the inner arrow fn.
 *
 * Hints:
 * - Detects `/* evolv-island *\/`
 * - Detects `export const dynamic = "force-static"`
 */
export declare function evolvMacros(): Plugin;
//# sourceMappingURL=macros.d.ts.map