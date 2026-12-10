import {NextResponse} from "next/server";
import {prisma} from "@/lib/prisma";
import { verificarUsuario} from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await verificarUsuario(req);

  if (!auth.autorizado) {
    return auth.respuesta;
  }

  try {
    const pedidos = await prisma.order.findMany({
      where: {
        userId: auth.userId!,
      },
      include: {
        items: {
          include: {
            product: {select:{name: true, imageUrl: true}},
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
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

  if (!auth.autorizado) {
    return auth.respuesta;
  }

  try {
    const body = await req.json();

    const { addressId, items } = body;

    // Validar dirección
    if (!addressId || !Number.isInteger(Number(addressId))) {
      return NextResponse.json(
        { message: "Selecciona una dirección válida" },
        { status: 400 }
      );
    }

    // Validar productos
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { message: "El pedido no contiene productos" },
        { status: 400 }
      );
    }

    if (items.length > 50) {
      return NextResponse.json(
        { message: "El pedido tiene demasiado productos" },
        { status: 400 }
      );
    }

    // Validar cada producto
    for (const item of items) {
      if (
        !Number.isInteger(Number(item.productId)) ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.productId) <= 0 ||
        Number(item.quantity) <= 0 ||
        Number(item.quantity) > 100
      ) {
        return NextResponse.json(
          { message: "Los productos del pedido no son válidos" },
          { status: 400 }
        );
      }
    }

    // Agrupar productos repetidos
    const cantidades = new Map<number, number>();

    for (const item of items) {
      const productId = Number(item.productId);
      const quantity = Number(item.quantity);

      cantidades.set(
        productId,
        (cantidades.get(productId) || 0) + quantity
      );
    }

    const productosPedido = Array.from(cantidades.entries()).map(
      ([productId, quantity]) => ({
        productId,
        quantity,
      })
    );

    // Transacción: todas las operaciones se completan o se revierten
    const pedido = await prisma.$transaction(async (tx) => {
      // Comprobar que la dirección pertenece al usuario
      const direccion = await tx.address.findFirst({
        where: {
          id: Number(addressId),
          userId: auth.userId!,
        },
      });

      if (!direccion) {
        throw new Error("DIRECCION_NO_VALIDA");
      }

      // Consultar los productos en la base de datos
      const ids = productosPedido.map((item) => item.productId);

      const productos = await tx.product.findMany({
        where: { 
          id: {
            in: ids,
            
          },
          active: true,
        },
      });

      // Comprobar que existen todos los productos
      if (productos.length !== productosPedido.length) {
        throw new Error("PRODUCTO_NO_EXISTE");
      }

      // Comprobar stock
      for (const item of productosPedido) {
        const producto = productos.find(
          (p) => p.id === item.productId
        );

        if (!producto || producto.stock < item.quantity) {
          throw new Error("STOCK_INSUFICIENTE");
        }
      }

      // Calcular total usando los precios de la base de datos
      let total = 0;

      const detalles = productosPedido.map((item) => {
        const producto = productos.find(
          (p) => p.id === item.productId
        );

        if (!producto) {
          throw new Error("PRODUCTO_NO_EXISTE");
        }

        total += producto.price * item.quantity;

        return {
          productId: producto.id,
          quantity: item.quantity,
          price: producto.price,
        };
      });

      // Descontar stock de manera condicionada
      for (const item of productosPedido) {
        const resultado = await tx.product.updateMany({
          where: {
            id: item.productId,
            stock: {
              gte: item.quantity,
            },
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        if (resultado.count !== 1) {
          throw new Error("STOCK_INSUFICIENTE");
        }
      }

      // Crear el pedido
      return await tx.order.create({
        data: {
          userId: auth.userId!,
          total,
          addressId: direccion.id,

          // Copia de los datos de envío
          shippingName: direccion.recipientName,
          shippingPhone: direccion.phone,
          shippingStreet: direccion.street,
          shippingAddressLine2: direccion.addressLine2,
          shippingCity: direccion.city,
          shippingProvince: direccion.province,
          shippingPostalCode: direccion.postalCode,
          shippingCountry: direccion.country,

          items: {
            create: detalles,
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });
    });

    return NextResponse.json(
      {
        message: "Pedido creado correctamente",
        pedido,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al crear pedido:", error);
    const mensaje = error instanceof Error ? error.message : "";

    if (mensaje === "DIRECCION_NO_VALIDA") {
      return NextResponse.json(
        { message: "La dirección no existe o no te pertenece" },
        { status: 400 }
      );
    }

    if (mensaje === "PRODUCTO_NO_EXISTE") {
      return NextResponse.json(
        { message: "Uno o más productos ya no están disponibles" },
        { status: 400 }
      );
    }

    if (mensaje === "STOCK_INSUFICIENTE") {
      return NextResponse.json(
        { message: "No hay suficiente stock de uno o más productos" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "No se pudo crear el pedido" },
      { status: 500 }
    );
  }
}