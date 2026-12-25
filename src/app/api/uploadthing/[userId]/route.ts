import type { NextRequest } from "next/server";
import { createRouteHandler } from "uploadthing/next";

import { getTenantUploadThingClient } from "@/lib/uploadthing/tenant-uploadthing";
import { ourFileRouter } from "@/lib/uploadthing-router";

const OBJECT_ID = /^[0-9a-f]{24}$/i;

/**
 * UploadThing calls this address when an upload ends. There is no session: the
 * library checks the signature of the request with the tenant's own token.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
): Promise<Response> {
  const { userId } = await params;
  const isCallback = req.headers.has("uploadthing-hook");
  const client =
    isCallback && OBJECT_ID.test(userId)
      ? await getTenantUploadThingClient(userId)
      : null;
  if (!client) return Response.json({ error: "Not found" }, { status: 404 });

  const { POST: handle } = createRouteHandler({
    router: ourFileRouter,
    config: { token: client.token },
  });
  return handle(req);
}
