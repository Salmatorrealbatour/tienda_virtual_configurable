import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verificarAdministrador } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    const pedidos = await prisma.order.findMany({
      include: {
        user: { select: { name: true, email: true } },
        items: {
          include: {
            product: { select: { name: true, imageUrl: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(pedidos);
  } catch (error) {
    console.error("Error al listar pedidos:", error);

    return NextResponse.json(
      { message: "Error al obtener los pedidos" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    const body = await req.json();
    const id = Number(body.id);
    const status = body.status;

    const estadosValidos = [
      "PENDING",
      "PAID",
      "CANCELED",
      "SHIPPED",
      "DELIVERED",
    ];

    if (!Number.isInteger(id) || id <= 0 || !estadosValidos.includes(status)) {
      return NextResponse.json(
        { message: "El pedido o el estado no son válidos" },
        { status: 400 }
      );
    }

    const pedidoActual = await prisma.order.findUnique({
      where: { id },
    });

    if (!pedidoActual) {
      return NextResponse.json(
        { message: "El pedido no existe" },
        { status: 404 }
      );
    }

    const transiciones: Record<string, string[]> = {
      PENDING: ["PAID", "CANCELED"],
      PAID: ["SHIPPED", "CANCELED"],
      SHIPPED: ["DELIVERED"],
      DELIVERED: [],
      CANCELED: [],
    };

    if (!transiciones[pedidoActual.status].includes(status)) {
      return NextResponse.json(
        {
          message: `No se puede cambiar de ${pedidoActual.status} a ${status}`,
        },
        { status: 400 }
      );
    }

    // Actualizar el pedido y, si se cancela, devolver el stock
    const pedido = await prisma.$transaction(async (tx) => {
      // La condición sobre el estado evita devolver el stock dos veces
      const actualizado = await tx.order.update({
        where: { id, status: pedidoActual.status },
        data: { status },
        include: { items: true },
      });

      if (status === "CANCELED") {
        for (const item of actualizado.items) {
          const data = { stock: { increment: item.quantity } };

          await tx.product.update({ where: { id: item.productId }, data });

          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data,
            });
          }
        }
      }

      return actualizado;
    });

    return NextResponse.json(pedido);
  } catch (error) {
    console.error("Error al actualizar pedido:", error);

    return NextResponse.json(
      { message: "No se pudo actualizar el pedido" },
      { status: 500 }
    );
  }
}