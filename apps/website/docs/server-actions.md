# Server Actions
Server actions are supported securely with HMAC tokens.

## Unified Macros
You can use `defineAction` to create server actions without any boilerplate. 
```ts
import { defineAction } from '@evolv/core';

export const action = defineAction(async (form, ctx) => {
    // Validated action 
});
```
