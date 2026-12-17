import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verificarAdministrador } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    const [
      totalProductos,
      totalClientes,
      totalPedidos,
      pedidosPendientes,
      pedidosPagados,
      productosAgotados,
      productosStockBajo,
    ] = await Promise.all([
      prisma.product.count(),
      prisma.user.count({
        where: { role: "USER" },
      }),
      prisma.order.count(),
      prisma.order.count({
        where: { status: "PENDING" },
      }),
      prisma.order.findMany({
        where: {
          status: {
            in: ["PAID", "SHIPPED", "DELIVERED"],
          },
        },
        select: { total: true },
      }),
      prisma.product.count({
        where: { stock: 0 },
      }),
      prisma.product.count({
        where: {
          stock: {
            gt: 0,
            lte: 5,
          },
        },
      }),
    ]);

    const facturacion = pedidosPagados.reduce(
      (total, pedido) => total + pedido.total,
      0
    );

    return NextResponse.json({
      totalProductos,
      totalClientes,
      totalPedidos,
      pedidosPendientes,
      facturacion,
      productosAgotados,
      productosStockBajo,
    });
  } catch (error) {
    console.error("Error al obtener estadísticas:", error);

    return NextResponse.json(
      { message: "Error al obtener estadísticas" },
      { status: 500 }
    );
  }
}