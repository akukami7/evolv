export declare const EVOLV_ACTION_SECRET: string;
import type { RouteManifest } from '@evolv/core';
export declare class ActionRegistry {
    private routes;
    initFromManifest(manifest: RouteManifest): void;
    getFilePath(id: string): string | undefined;
}
export declare function generateActionId(filePath: string, exportName?: string): string;
export declare function signActionToken(actionId: string, expiresAt: number, secret: string): Promise<string>;
export declare function verifyActionToken(token: string | null | undefined, actionId: string, secret: string): Promise<boolean>;
//# sourceMappingURL=actions.d.ts.map