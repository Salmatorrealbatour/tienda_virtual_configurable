

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verificarAdministrador } from '@/lib/auth';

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

    const producto = await prisma.product.findUnique({
      where: { id: productoId },
    });

    if (!producto) {
      return NextResponse.json(
        { message: 'Producto no encontrado' },
        { status: 404 }
      );
    }

    await prisma.product.delete({
      where: { id: productoId },
    });

    return NextResponse.json({
      message: 'Producto eliminado correctamente',
    });
  } catch (error) {
    console.error('Error al eliminar el producto:', error);

    return NextResponse.json(
      { message: 'No se pudo eliminar el producto' },
      { status: 500 }
    );
  }
}
