import type { LoadContext } from './context.js';
import type { ActionContext } from './actions.js';
export declare function defineLoad<T>(fn: (ctx: LoadContext) => T | Promise<T>): (ctx: LoadContext) => T | Promise<T>;
export declare function defineAction<T>(fn: (input: unknown, ctx: ActionContext) => T | Promise<T>): (input: unknown, ctx: ActionContext) => T | Promise<T>;
//# sourceMappingURL=macros.d.ts.map