import type { Middleware } from './middleware.js';
export declare function generateRequestId(): string;
export interface LogEntry {
    ts: string;
    requestId: string;
    method: string;
    path: string;
    status: number;
    ms: number;
    runtime: string;
}
export declare function logRequest(entry: LogEntry): void;
export declare function observabilityMiddleware(runtime?: string): Middleware;
export declare function errorBoundary(env?: 'development' | 'production'): Middleware;
//# sourceMappingURL=observability.d.ts.map