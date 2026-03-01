import { defineConfig } from 'vite';
import { evolvVitePlugin } from '@evolv/build';
import { svelte } from '@sveltejs/vite-plugin-svelte';

export default defineConfig({
    plugins: [evolvVitePlugin(), svelte({ compilerOptions: { hydratable: true } })]
});
