import type { RequestContext } from '@evolv/core';
export interface SessionApi {
    get(key: string): any;
    set(key: string, value: any): void;
    unset(key: string): void;
    commit(res: Response): Promise<Response>;
}
export declare function session(req: Request, ctx: RequestContext): Promise<SessionApi>;
//# sourceMappingURL=session.d.ts.map