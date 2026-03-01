export function validateEnv(schema, processEnv) {
    const raw = processEnv ?? (typeof process !== 'undefined' ? process.env : {});
    try {
        return schema.parse(raw);
    }
    catch (err) {
        const message = err?.errors
            ? err.errors.map((e) => `  - ${e.path?.join('.') || e.key || 'unknown'}: ${e.message}`).join('\n')
            : err?.message || String(err);
        throw new Error(`\n❌ Environment validation failed:\n${message}\n`);
    }
}
