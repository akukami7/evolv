export interface EnvSchema {
    parse(env: Record<string, string | undefined>): Record<string, any>;
}

export interface LoadEnvResult {
    env: Record<string, any>;
}

export function validateEnv(schema: EnvSchema, processEnv?: Record<string, string | undefined>): Record<string, any> {
    const raw = processEnv ?? (typeof process !== 'undefined' ? process.env : {});
    try {
        return schema.parse(raw);
    } catch (err: any) {
        const message = err?.errors
            ? err.errors.map((e: any) => `  - ${e.path?.join('.') || e.key || 'unknown'}: ${e.message}`).join('\n')
            : err?.message || String(err);
        throw new Error(`\n❌ Environment validation failed:\n${message}\n`);
    }
}
