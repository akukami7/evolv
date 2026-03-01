import { type ReactNode, type MouseEvent } from 'react';
import { EvolvClientRouter } from '@evolv/router/client';
export declare function useEvolvRouter(): EvolvClientRouter | null;
export declare function useEvolvData<T = unknown>(): T;
export declare function useEvolvMeta(): Record<string, unknown>;
export interface LinkProps {
    href: string;
    replace?: boolean;
    prefetch?: boolean;
    children: ReactNode;
    className?: string;
    style?: React.CSSProperties;
    onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
}
export declare const Link: import("react").ForwardRefExoticComponent<LinkProps & import("react").RefAttributes<HTMLAnchorElement>>;
export interface StartClientOptions {
    pages: Record<string, () => Promise<unknown>>;
    layouts: Record<string, () => Promise<unknown>>;
}
export declare function startClient({ pages, layouts }: StartClientOptions): Promise<void>;
//# sourceMappingURL=client.d.ts.map