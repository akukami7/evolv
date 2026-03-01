import type { CryptoProvider } from './adapters.js';
export interface CookieOptions {
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: 'lax' | 'strict' | 'none';
    path?: string;
    domain?: string;
    maxAge?: number;
    expires?: Date;
}
export declare function parseCookies(header: string | null): Map<string, string>;
export declare function serializeCookie(name: string, value: string, opts?: CookieOptions): string;
export interface CookiesApi {
    get(name: string): string | undefined;
    set(name: string, value: string, opts?: CookieOptions): void;
    delete(name: string, opts?: CookieOptions): void;
    commit(res: Response): Response;
}
export declare function cookies(req: Request): CookiesApi;
export declare function sign(value: string, secret: string, crypto: CryptoProvider): Promise<string>;
export declare function verify(value: string, secret: string, crypto: CryptoProvider): Promise<boolean>;
export declare function setSignedCookie(api: CookiesApi, name: string, value: string, secret: string, crypto: CryptoProvider, opts?: CookieOptions): Promise<void>;
export declare function getSignedCookie(api: CookiesApi, name: string, secret: string, crypto: CryptoProvider): Promise<string | undefined>;
//# sourceMappingURL=cookies.d.ts.map