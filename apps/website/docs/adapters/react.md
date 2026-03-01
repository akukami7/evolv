# React Adapter
Evolv provides a robust adapter for React (`@evolv/react`), supporting React Server Components and Server Actions.

## Setup
In your `vite.config.ts`:
```ts
import { defineConfig } from 'vite';
import { evolvVitePlugin } from '@evolv/build';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [evolvVitePlugin(), react()]
});
```
