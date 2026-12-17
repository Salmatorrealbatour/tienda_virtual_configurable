
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verificarAdministrador } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const auth = await verificarAdministrador(req);

    if (!auth.autorizado) {
      return auth.respuesta;
    }

    const hoy = new Date();

    const inicioMesActual = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      1
    );

    const inicioPeriodo = new Date(
      hoy.getFullYear(),
      hoy.getMonth() - 5,
      1
    );

    const pedidos = await prisma.order.findMany({
      where: {
        status: {
          in: ["PAID", "SHIPPED", "DELIVERED"],
        },
        createdAt: {
          gte: inicioPeriodo,
          lt: new Date(
            hoy.getFullYear(),
            hoy.getMonth() + 1,
            1
          ),
        },
      },
      select: {
        total: true,
        createdAt: true,
      },
    });

    const ventas = Array.from({ length: 6 }, (_, i) => {
      const fecha = new Date(
        hoy.getFullYear(),
        hoy.getMonth() - 5 + i,
        1
      );

      return {
        mes: fecha.toLocaleDateString("es-ES", {
          month: "short",
          year: "numeric",
        }),
        total: 0,
        fecha,
      };
    });

    for (const pedido of pedidos) {
      const mesPedido = new Date(
        pedido.createdAt.getFullYear(),
        pedido.createdAt.getMonth(),
        1
      );

      const mes = ventas.find(
        (v) => v.fecha.getTime() === mesPedido.getTime()
      );

      if (mes) {
        mes.total += pedido.total;
      }
    }

    return NextResponse.json(
      ventas.map(({ mes, total }) => ({
        mes,
        total,
      }))
    );
  } catch (error) {
    console.error("Error al obtener ventas mensuales:", error);

    return NextResponse.json(
      { message: "Error al obtener ventas mensuales" },
      { status: 500 }
    );
  }
}
