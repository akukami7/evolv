import { defineLoad } from '@evolv/core';

export const load = defineLoad(async (ctx) => {
    return {
        type: 'data',
        data: {
            message: 'Hello from Vue load function!',
            count: 10
        }
    };
});
