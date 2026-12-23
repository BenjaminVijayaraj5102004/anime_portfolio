export async function GET(): Promise<Response> {
  return Response.json(
    {
      ok: true,
      service: 'benjamin-vijayaraj',
      timestamp: new Date().toISOString(),
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
