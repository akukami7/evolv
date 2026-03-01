import { z } from 'zod';

const envSchema = z.object({
    EVOLV_SESSION_SECRET: z.string().min(8, 'EVOLV_SESSION_SECRET must be at least 8 characters'),
    EVOLV_REVALIDATE_SECRET: z.string().optional(),
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(processEnv?: Record<string, string | undefined>): Env {
    const raw = processEnv ?? process.env;
    const result = envSchema.safeParse(raw);
    if (!result.success) {
        const formatted = result.error.issues
            .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
            .join('\n');
        throw new Error(`\n❌ Environment validation failed:\n${formatted}\n`);
    }
    return result.data;
}

export default envSchema;
