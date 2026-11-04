import { NextResponse, type NextRequest } from 'next/server';
import { getPetSlug } from '@/lib/pets';

/**
 * QR short link: /p/22 → /pets/kiwi?from=qr.
 * QR codes use the pet's ID because it never changes, unlike the slug.
 * `from=qr` lets the pet page show the owner's contacts to the finder.
 */
export async function GET(request: NextRequest, ctx: RouteContext<'/p/[id]'>) {
  const { id } = await ctx.params;
  const petId = Number.parseInt(id, 10);
  const slug = petId ? await getPetSlug(petId) : null;

  if (!slug) {
    return new NextResponse('Pet not found', { status: 404 });
  }

  return NextResponse.redirect(new URL(`/pets/${slug}?from=qr`, request.url));
}
