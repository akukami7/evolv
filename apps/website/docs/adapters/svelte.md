# Svelte Adapter
Evolv supports Svelte components via `@evolv/svelte`.

## Setup
In your `vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import { evolvVitePlugin } from '@evolv/build';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
  plugins: [evolvVitePlugin(), svelte({ compilerOptions: { hydratable: true } })]
});
```

Define islands using the `<!-- evolv-island -->` macro comment.
