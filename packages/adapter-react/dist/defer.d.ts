import React from 'react';
import type { DeferredData } from '@evolv/core';
interface DeferProps<T> {
    id?: string;
    resolve: DeferredData<T>;
    fallback: React.ReactNode;
    children: (data: T) => React.ReactNode;
}
/**
 * Universal HTML Patch Streaming component.
 * In SSR, immediately renders the fallback inside a boundary.
 * The server streaming implementation later injects `<script>` tags to replace the boundary.
 */
export declare function Defer<T>({ resolve, fallback, id }: DeferProps<T>): import("react/jsx-runtime").JSX.Element;
export {};
//# sourceMappingURL=defer.d.ts.map