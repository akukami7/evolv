import { startClient } from '@evolv/react/client';
import './globals.css';

const pages = import.meta.glob('./**/page.tsx');
const layouts = import.meta.glob('./**/layout.tsx');

startClient({
    pages: pages as Record<string, () => Promise<unknown>>,
    layouts: layouts as Record<string, () => Promise<unknown>>,
});
