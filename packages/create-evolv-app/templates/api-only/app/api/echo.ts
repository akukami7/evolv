import type { RouteContext } from '@evolv/core';

export async function POST(req: Request) {
    const body = await req.json();
    return Response.json({
        message: 'Echo from __APP_NAME__',
        data: body
    });
}
