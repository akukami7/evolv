export async function GET(req: Request): Promise<Response> {
  return Response.json({
    message: 'Hello from Evolv API!',
    timestamp: new Date().toISOString(),
  });
}

export async function POST(req: Request): Promise<Response> {
  const body = await req.json().catch(() => ({}));

  return Response.json(
    {
      received: body,
      message: 'POST request handled by Evolv',
    },
    { status: 201 }
  );
}
