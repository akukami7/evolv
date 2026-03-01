import { defineConfig } from 'vite';
import { evolvVitePlugin } from '@evolv/build';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
    plugins: [evolvVitePlugin(), vue()]
});
