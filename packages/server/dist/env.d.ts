export interface EnvSchema {
    parse(env: Record<string, string | undefined>): Record<string, any>;
}
export interface LoadEnvResult {
    env: Record<string, any>;
}
export declare function validateEnv(schema: EnvSchema, processEnv?: Record<string, string | undefined>): Record<string, any>;
//# sourceMappingURL=env.d.ts.map