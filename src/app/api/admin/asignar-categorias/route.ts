import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verificarAdministrador } from '@/lib/auth';

export async function POST(req: Request) {
  const admin = await verificarAdministrador(req);

  if (!admin) {
    return NextResponse.json(
      { message: 'No autorizado' },
      { status: 401 }
    );
  }

  try {
    const asignaciones = [
      { id: 170, categoryId: 4 },
      { id: 168, categoryId: 6 },
      { id: 167, categoryId: 4 },
      { id: 104, categoryId: 6 },
    ];

    await prisma.$transaction(
  asignaciones.map((asignacion) =>
    prisma.product.update({
      where: { id: asignacion.id },
      data: { categoryId: asignacion.categoryId },
    })
  )
);

    return NextResponse.json({
      message: 'Categorías asignadas correctamente',
    });
  } catch (error) {
    console.error('Error al asignar categorías:', error);

    return NextResponse.json(
      { message: 'No se pudieron asignar las categorías' },
      { status: 500 }
    );
  }
}