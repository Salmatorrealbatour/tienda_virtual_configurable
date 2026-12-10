
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verificarAdministrador } from '@/lib/auth';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productoId = Number(id);

    if (!Number.isInteger(productoId) || productoId <= 0) {
      return NextResponse.json(
        { message: 'ID de producto no válido' },
        { status: 400 }
      );
    }

const producto = await prisma.product.findFirst({
  where: { id: productoId, active: true },
  include: {
    variants: {
      orderBy: {
        size: "asc",
      },
    },
  },
});
    if (!producto) {
      return NextResponse.json(
        { message: 'Producto no encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json(producto);
  } catch (error) {
    console.error('Error al consultar el producto:', error);

    return NextResponse.json(
      { message: 'Error al consultar el producto' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    const { id } = await params;
    const productoId = Number(id);

    if (!Number.isInteger(productoId) || productoId <= 0) {
      return NextResponse.json(
        { message: 'ID de producto no válido' },
        { status: 400 }
      );
    }

    const producto = await prisma.product.findFirst({
      where: { id: productoId, active: true },
    });

    if (!producto) {
      return NextResponse.json(
        { message: 'Producto no encontrado o ya archivado' },
        { status: 404 }
      );
    }

    await prisma.product.update({
      where: { id: productoId },
      data: { active: false },
    });

    return NextResponse.json({
      message: 'Producto archivado correctamente',
    });
  } catch (error) {
    console.error('Error al archivar el producto:', error);
    return NextResponse.json(
      { message: 'Error al archivar el producto' },
      { status: 500 }
    );
  }
}
