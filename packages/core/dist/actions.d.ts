import type { LoadContext } from './context.js';
export type ActionResult = {
    type: 'redirect';
    location: string;
    status?: 303 | 307 | 308;
} | {
    type: 'json';
    data: any;
    status?: number;
} | {
    type: 'revalidate';
    paths: string[];
    then?: ActionResult;
} | {
    type: 'ok';
};
export interface ActionContext extends LoadContext {
    revalidatePath: (path: string) => Promise<void>;
    revalidateTag: (tag: string) => Promise<void>;
    invalidateFetchKey: (key: string) => Promise<void>;
}
export type ActionFunction = (input: FormData | unknown, ctx: ActionContext) => Promise<ActionResult> | ActionResult;
//# sourceMappingURL=actions.d.ts.map