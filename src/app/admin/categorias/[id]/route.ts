import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verificarAdministrador } from "@/lib/auth";

type Contexto = { params: Promise<{ id: string }> };

export async function PUT(req: Request, { params }: Contexto) {
  const auth = await verificarAdministrador(req);
  if (!auth.autorizado) return auth.respuesta;

  const { id } = await params;
  const body = await req.json();

  const categoria = await prisma.category.update({
    where: { id: Number(id) },
    data: {
      name: body.name,
      slug: body.slug,
    },
  });

  return NextResponse.json(categoria);
}

export async function DELETE(req: Request, { params }: Contexto) {
  const auth = await verificarAdministrador(req);
  if (!auth.autorizado) return auth.respuesta;

  const { id } = await params;

  await prisma.category.delete({
    where: { id: Number(id) },
  });

  return NextResponse.json({ message: "Categoría eliminada" });
}
