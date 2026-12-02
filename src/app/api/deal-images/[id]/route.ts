import { getSessionUser, isAuthConfigured } from "@/lib/auth0";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (isAuthConfigured() && !(await getSessionUser())) return new Response(null, { status: 401 });
  const { id } = await context.params;
  const image = await prisma.dealImage.findUnique({ where: { id }, select: { data: true, mimeType: true } });
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.mimeType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
