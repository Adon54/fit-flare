import 'server-only';

export function catchHandler<T extends Request>(
  handler: (req: T) => Promise<Response>,
) {
  return async (req: T): Promise<Response> => {
    try {
      return await handler(req);
    } catch (error) {
      console.error(error);
      console.log(error.message);

      return Response.json({ error: 'internal_server_error' }, { status: 500 });
    }
  };
}
