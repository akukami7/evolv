# Evolv Framework RFC

## Overview

Evolv is a universal web framework designed as an alternative to Next.js with a focus on explicitness, web standards, and framework-agnostic architecture.

## Goals

1. **Universal**: Works with React, Vue, Svelte, Solid, or any UI framework
2. **Web Standards First**: Built on Request/Response, Fetch API, Web Streams
3. **No Magic**: Everything is explicitly imported and configured
4. **Production Quality**: No TODOs or stub implementations in critical paths
5. **ESM Only**: Native ES modules throughout

## Differences from Next.js

| Aspect | Next.js | Evolv |
|--------|---------|-------|
| UI Framework | React only | Any via adapters |
| Routing Convention | Magic file system | Explicit app/ directory |
| Data Fetching | Multiple patterns | Single `load()` function |
| API Routes | `pages/api/` | `app/api/` with standard handlers |
| Configuration | `next.config.js` | `evolv.config.js` with adapter |
| Build Output | `.next/` | Explicit `dist/` |

## App Directory Structure

```
app/
├── page.tsx              # Home page (path: /)
├── layout.tsx            # Root layout
├── about/
│   └── page.tsx          # About page (path: /about)
├── blog/
│   ├── page.tsx          # Blog index (path: /blog)
│   └── [slug]/
│       └── page.tsx      # Blog post (path: /blog/:slug)
├── api/
│   └── hello.ts          # API endpoint (path: /api/hello)
└── dashboard/
    ├── layout.tsx        # Dashboard layout
    └── page.tsx          # Dashboard page
```

## Page Contract

```typescript
// app/page.tsx
export default function HomePage({ data, params, query, url }: RouteContext) {
  return <h1>Hello {data.name}</h1>;
}

// Optional: Server-side data loading
export async function load(ctx: LoadContext): Promise<LoadResult> {
  return {
    type: 'data',
    data: { name: 'World' }
  };
}
```

## API Route Contract

```typescript
// app/api/hello.ts
export async function GET(req: Request): Promise<Response> {
  return Response.json({ message: 'Hello' });
}

export async function POST(req: Request): Promise<Response> {
  const body = await req.json();
  return Response.json({ received: body }, { status: 201 });
}
```

## Adapter Contract

Adapters bridge Evolv core with UI frameworks.

```typescript
interface Adapter {
  name: string;
  version: string;
  
  createServerRenderer(): ServerRenderer;
  createClientHydrator(): ClientHydrator;
  
  // Optional: Build transformations
  transformForServer?(code: string, id: string): string;
  transformForClient?(code: string, id: string): string;
}

interface ServerRenderer {
  render(opts: {
    route: PageRoute;
    component: unknown;
    context: RouteContext;
    manifest: RouteManifest;
  }): ServerRenderResult;
}

interface ClientHydrator {
  hydrate(opts: { ... }): void;
  render(opts: { ... }): void;
}
```

## Configuration

```javascript
// evolv.config.js
import { reactAdapter } from '@evolv/react';

export default {
  adapter: reactAdapter,
  appDir: './app',
  outDir: './dist',
  server: {
    port: 3000,
  }
};
```

## Type Definitions

### RouteManifest

```typescript
type RouteManifest = {
  pages: PageRoute[];
  apis: ApiRoute[];
  layouts: LayoutRoute[];
  version: string;
  timestamp: number;
};
```

### LoadResult

```typescript
type LoadResult =
  | { type: 'data'; data: unknown; status?: number; headers?: HeadersInit }
  | { type: 'redirect'; location: string; status?: 301 | 302 | 307 | 308 }
  | { type: 'error'; error: Error | string; status?: number }
  | { type: 'notFound' };
```

## CLI Commands

```bash
evolv dev          # Start development server
evolv build        # Build for production
evolv start        # Start production server
```

## File Routing Conventions

| Pattern | Meaning |
|---------|---------|
| `page.tsx` | Page component |
| `layout.tsx` | Layout wrapper |
| `[param]` | Required dynamic segment |
| `[[param]]` | Optional dynamic segment |
| `[...rest]` | Catch-all segment |
| `api/` | API routes directory |
