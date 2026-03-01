# Getting Started

Welcome to Evolv! Build fast, universally compliant applications with familiar tools.

## Install
Ensure you have Node.js 18+ installed.

## Create App
```bash
npx create-evolv-app my-app
cd my-app
pnpm install
```

## Run Dev
Run the development server natively powered by Vite.
```bash
pnpm dev
```

## Build / Start
Build the final application artifacts for production and run the node http server.
```bash
pnpm build
pnpm start
```

## Routing Rules
Evolv relies on intuitive File-System routing via the `app/` structure:
- `app/page.tsx` maps resolving route `/`.
- `app/about/page.tsx` maps resolving route `/about`.
- Dynamic segments map properly. Example: `app/blog/[slug]/page.tsx` acts as `/blog/:slug`.

## API Routes Rules
Any files mapped in `app/api/` execute purely as API endpoints, returning standardized `Response` objects.
```typescript
export async function GET(req: Request) { 
    return Response.json({ status: 'ok' }); 
}

export async function POST(req: Request) { 
    const data = await req.json();
    return Response.json(data); 
}
```

## Data Loading Contract
Export an asynchronous `load` function natively allowing safe server execution prior to rendering UI components.
```typescript
export async function load(ctx) {
    const user = await fetchUser(ctx.params.id);
    return { user };
}
```
This data stream becomes strictly localized into the page component's `{ data }` property.
