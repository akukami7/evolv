import { describe, it, expect } from 'vitest';
import { validateEnv } from '../src/env.js';

// Simple mock schema that mimics Zod's parse interface
const validSchema = {
    parse(env: Record<string, string | undefined>) {
        if (!env.EVOLV_SESSION_SECRET || env.EVOLV_SESSION_SECRET.length < 8) {
            throw {
                errors: [
                    { path: ['EVOLV_SESSION_SECRET'], message: 'must be at least 8 characters' }
                ]
            };
        }
        return {
            EVOLV_SESSION_SECRET: env.EVOLV_SESSION_SECRET,
            EVOLV_REVALIDATE_SECRET: env.EVOLV_REVALIDATE_SECRET,
            NODE_ENV: env.NODE_ENV || 'development',
        };
    }
};

describe('validateEnv', () => {
    it('passes with valid env', () => {
        const result = validateEnv(validSchema, {
            EVOLV_SESSION_SECRET: 'my-secret-key-long-enough',
            NODE_ENV: 'production',
        });
        expect(result.EVOLV_SESSION_SECRET).toBe('my-secret-key-long-enough');
        expect(result.NODE_ENV).toBe('production');
    });

    it('throws on invalid env', () => {
        expect(() => validateEnv(validSchema, {
            EVOLV_SESSION_SECRET: 'short',
        })).toThrow('Environment validation failed');
    });

    it('throws on missing required field', () => {
        expect(() => validateEnv(validSchema, {})).toThrow('Environment validation failed');
    });

    it('includes field name in error message', () => {
        try {
            validateEnv(validSchema, { EVOLV_SESSION_SECRET: '' });
        } catch (err: any) {
            expect(err.message).toContain('EVOLV_SESSION_SECRET');
        }
    });
});
