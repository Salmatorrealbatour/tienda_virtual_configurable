import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verificarAdministrador } from "@/lib/auth";

export async function PATCH(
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
        { message: "ID de producto no válido" },
        { status: 400 }
      );
    }

    const resultado = await prisma.product.updateMany({
      where: { id: productoId, active: false },
      data: { active: true },
    });

    if (resultado.count !== 1) {
      return NextResponse.json(
        { message: "Producto no encontrado o ya estaba activo" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Producto reactivado correctamente",
    });
  } catch (error) {
    console.error("Error al reactivar el producto:", error);

    return NextResponse.json(
      { message: "No se pudo reactivar el producto" },
      { status: 500 }
    );
  }
}