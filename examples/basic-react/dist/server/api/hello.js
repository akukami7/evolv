async function GET(req) {
  return Response.json({
    message: "Hello from Evolv API!",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
}
async function POST(req) {
  const body = await req.json().catch(() => ({}));
  return Response.json(
    {
      received: body,
      message: "POST request handled by Evolv"
    },
    { status: 201 }
  );
}
export {
  GET,
  POST
};
