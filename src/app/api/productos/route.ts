import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const productos = await prisma.product.findMany({
      orderBy: { id: 'desc' },
      include: { 
        category: true,
      },
    });
console.log(
  "Productos y categorías:",
  productos.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
  }))
  );
    return NextResponse.json(productos);
  } catch (error) {
    console.error('Error al listar productos:', error);
    return NextResponse.json(
      { message: 'Error al obtener los productos' },
      { status: 500 }
    );
  }
}
