import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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

    const producto = await prisma.product.findUnique({
      where: { id: productoId },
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
