import type { LoadContext } from './context.js';
import type { ActionContext } from './actions.js';

export function defineLoad<T>(fn: (ctx: LoadContext) => T | Promise<T>): (ctx: LoadContext) => T | Promise<T> {
    return fn;
}

export function defineAction<T>(fn: (input: unknown, ctx: ActionContext) => T | Promise<T>): (input: unknown, ctx: ActionContext) => T | Promise<T> {
    return fn;
}
