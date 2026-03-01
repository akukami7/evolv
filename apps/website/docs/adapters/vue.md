# Vue Adapter
Evolv supports Vue 3 via `@evolv/vue`, enabling SSR and Island Hydration.

## Setup
In your `vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import { evolvVitePlugin } from '@evolv/build';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [evolvVitePlugin(), vue()]
});
```

Define islands using the `<!-- evolv-island -->` macro.
