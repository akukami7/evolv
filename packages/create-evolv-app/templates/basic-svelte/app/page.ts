import { defineLoad } from '@evolv/core';

export const load = defineLoad(async (ctx) => {
    return {
        type: 'data',
        data: {
            message: 'Hello from Svelte load function!',
            count: 42
        }
    };
});
