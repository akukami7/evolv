export interface CryptoProvider {
    hmacSHA256(data: string, secret: string): Promise<Uint8Array> | Uint8Array;
}
export interface RuntimeAdapter<Input = any, Output = any> {
    name: 'node' | 'edge';
    toRequest(input: Input): Request;
    sendResponse(res: Response, output: Output): Promise<void>;
    getEnv(): Record<string, string | undefined>;
    crypto: CryptoProvider;
}
//# sourceMappingURL=types.d.ts.map