import type { RouteContext } from '@evolv/core';

export async function GET(ctx: RouteContext) {
    return Response.json({ message: 'Hello from apps/test-app-styled API!' });
}
