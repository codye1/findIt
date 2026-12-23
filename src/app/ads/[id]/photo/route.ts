import { adRepository } from "@/data/ad-repository";

export async function GET(_request: Request, { params }: RouteContext<"/ads/[id]/photo">) {
  const { id } = await params;
  const photo = await adRepository.findPhoto(id);
  if (!photo) return new Response(null, { status: 404 });

  return new Response(photo.data, {
    headers: {
      "Content-Type": photo.mimeType,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
