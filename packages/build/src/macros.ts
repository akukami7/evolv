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
export function evolvMacros(): Plugin {
    return {
        name: 'evolv-macros',
        enforce: 'pre',
        transform(code: string, id: string) {
            if (!id.match(/\.(tsx?|jsx?|svelte|vue)$/)) return null;

            let transformed = code;
            let hasMutations = false;

            // Unpack defineLoad
            if (transformed.includes('defineLoad(')) {
                transformed = transformed.replace(/defineLoad\(([\s\S]*?)\);?$/m, '$1;');
                hasMutations = true;
            }

            // Unpack defineAction
            if (transformed.includes('defineAction(')) {
                transformed = transformed.replace(/defineAction\(([\s\S]*?)\);?$/m, '$1;');
                hasMutations = true;
            }

            // We might strip the import if we want to be clean
            if (hasMutations && transformed.includes('from "@evolv/core"')) {
                transformed = transformed.replace(/import\s+{([^}]*?)(defineLoad|defineAction)([^}]*?)}\s+from\s+['"]@evolv\/core['"];?/g,
                    (_match, p1, _p2, p3) => {
                        const rest = (p1 + p3).replace(/,\s*,/g, ',').trim().replace(/(^,)|(,$)/g, '');
                        if (!rest) return ''; // remove whole import if empty
                        return `import { ${rest} } from "@evolv/core";`;
                    });
            }

            if (hasMutations) {
                return {
                    code: transformed,
                    map: null
                };
            }

            return null;
        }
    };
}
