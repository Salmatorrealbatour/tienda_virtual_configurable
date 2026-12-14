import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verificarUsuario } from "@/lib/auth";
import { calcularEnvio} from "@/lib/pricing";

const ERRORES: Record<string, string> = {
  DIRECCION_NO_VALIDA: "La dirección no existe o no te pertenece",
  PRODUCTO_NO_EXISTE: "Uno o más productos o tallas ya no están disponibles",
  STOCK_INSUFICIENTE: "No hay suficiente stock de uno o más productos",
};

const error400 = (message: string) =>
  NextResponse.json({ message }, { status: 400 });

export async function GET(req: Request) {
  const auth = await verificarUsuario(req);
  if (!auth.autorizado) return auth.respuesta;

  try {
    const pedidos = await prisma.order.findMany({
      where: { userId: auth.userId! },
      include: {
        items: {
          include: { product: { select: { name: true, imageUrl: true } } },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(pedidos);
  } catch (error) {
    console.error("Error al consultar pedidos:", error);
    return NextResponse.json(
      { message: "No se pudieron consultar los pedidos" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const auth = await verificarUsuario(req);
  if (!auth.autorizado) return auth.respuesta;

  try {
    const { addressId, items } = await req.json();

    if (!addressId || !Number.isInteger(Number(addressId))) {
      return error400("Selecciona una dirección válida");
    }

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return error400("El número de productos no es válido");
    }

    // Validar y agrupar por producto y talla
    const lineas = new Map<
      string,
      { productId: number; variantId: number | null; quantity: number }
    >();

    for (const item of items) {
      const productId = Number(item.productId);
      const variantId = Number(item.variantId) || null;
      const cantidad = Number(item.quantity);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(cantidad) ||
        cantidad <= 0 ||
        cantidad > 100
      ) {
        return error400("Los productos del pedido no son válidos");
      }

      const clave = `${productId}-${variantId}`;
      const quantity = cantidad + (lineas.get(clave)?.quantity ?? 0);
      lineas.set(clave, { productId, variantId, quantity });
    }

    const pedido = await prisma.$transaction(async (tx) => {
      const direccion = await tx.address.findFirst({
        where: { id: Number(addressId), userId: auth.userId! },
      });
      if (!direccion) throw new Error("DIRECCION_NO_VALIDA");

      const productos = await tx.product.findMany({
        where: {
          id: { in: [...lineas.values()].map((l) => l.productId) },
          active: true,
        },
        include: { variants: true },
      });

      let total = 0;
      const detalles = [];

      for (const linea of lineas.values()) {
        const producto = productos.find((p) => p.id === linea.productId);
        if (!producto) throw new Error("PRODUCTO_NO_EXISTE");

        const talla = producto.variants.find((v) => v.id === linea.variantId);
        if (!talla && (producto.variants.length > 0 || linea.variantId)) {
          throw new Error("PRODUCTO_NO_EXISTE");
        }

        // Descontar stock solo si hay suficiente
        const condicion = { stock: { gte: linea.quantity } };
        const data = { stock: { decrement: linea.quantity } };

        if (talla) {
          const r = await tx.productVariant.updateMany({
            where: { id: talla.id, ...condicion },
            data,
          });
          if (r.count !== 1) throw new Error("STOCK_INSUFICIENTE");
        }

        const r = await tx.product.updateMany({
          where: { id: producto.id, ...condicion },
          data,
        });
        if (r.count !== 1) throw new Error("STOCK_INSUFICIENTE");

        total += producto.price * linea.quantity;
        detalles.push({
          productId: producto.id,
          variantId: talla?.id ?? null,
          size: talla?.size ?? "Única",
          quantity: linea.quantity,
          price: producto.price,
        });
      }

      const envio = calcularEnvio(total);
      return tx.order.create({
        data: {
          userId: auth.userId!,
          total: total + envio,
          shippingCost: envio,
          addressId: direccion.id,
          shippingName: direccion.recipientName,
          shippingPhone: direccion.phone,
          shippingStreet: direccion.street,
          shippingAddressLine2: direccion.addressLine2,
          shippingCity: direccion.city,
          shippingProvince: direccion.province,
          shippingPostalCode: direccion.postalCode,
          shippingCountry: direccion.country,
          items: { create: detalles },
        },
       include: {
  items: {
    include: { product: { select: { name: true, imageUrl: true } } },
  },
},
      });
    });

    return NextResponse.json(
      { message: "Pedido creado correctamente", pedido },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al crear pedido:", error);
    const mensaje = error instanceof Error ? ERRORES[error.message] : undefined;
    if (mensaje) return error400(mensaje);

    return NextResponse.json(
      { message: "No se pudo crear el pedido" },
      { status: 500 }
    );
  }
}