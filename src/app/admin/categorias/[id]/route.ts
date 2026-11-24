
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(req: Request, { params }: any) {
  const body = await req.json();

  const categoria = await prisma.category.update({
    where: { id: Number(params.id) },
    data: {
      name: body.name,
      slug: body.slug,
    },
  });

  return NextResponse.json(categoria);
}

export async function DELETE(req: Request, { params }: any) {
  await prisma.category.delete({
    where: { id: Number(params.id) },
  });

  return NextResponse.json({ message: 'Categoría eliminada' });
}
