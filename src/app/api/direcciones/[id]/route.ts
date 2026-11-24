
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verificarUsuario } from "@/lib/auth";

type Contexto = {
  params: Promise<{ id: string }>;
};

// EDITAR DIRECCIÓN
export async function PUT(
  req: Request,
  context: Contexto
) {
  const auth = await verificarUsuario(req);

  if (!auth.autorizado) {
    return auth.respuesta;
  }

  try {
    const { id } = await context.params;
    const direccionId = Number(id);

    if (!Number.isInteger(direccionId) || direccionId <= 0) {
      return NextResponse.json(
        { message: "Identificador inválido" },
        { status: 400 }
      );
    }

    const direccion = await prisma.address.findFirst({
      where: {
        id: direccionId,
        userId: auth.userId!,
      },
    });

    if (!direccion) {
      return NextResponse.json(
        { message: "Dirección no encontrada" },
        { status: 404 }
      );
    }

    const body = await req.json();

    const {
      alias,
      recipientName,
      phone,
      street,
      addressLine2,
      city,
      province,
      postalCode,
      country,
    } = body;

    if (
      !alias ||
      !recipientName ||
      !phone ||
      !street ||
      !city ||
      !province ||
      !postalCode
    ) {
      return NextResponse.json(
        { message: "Faltan campos obligatorios" },
        { status: 400 }
      );
    }

    const actualizada = await prisma.address.update({
      where: {
        id: direccionId,
      },
      data: {
        alias,
        recipientName,
        phone,
        street,
        addressLine2: addressLine2 || null,
        city,
        province,
        postalCode,
        country: country || "España",
      },
    });

    return NextResponse.json(actualizada);

  } catch (error) {
    console.error("Error al actualizar dirección:", error);

    return NextResponse.json(
      { message: "Error al actualizar la dirección" },
      { status: 500 }
    );
  }
}

// ELIMINAR DIRECCIÓN
export async function DELETE(
  req: Request,
  context: Contexto
) {
  const auth = await verificarUsuario(req);

  if (!auth.autorizado) {
    return auth.respuesta;
  }

  try {
    const { id } = await context.params;
    const direccionId = Number(id);

    if (!Number.isInteger(direccionId) || direccionId <= 0) {
      return NextResponse.json(
        { message: "Identificador inválido" },
        { status: 400 }
      );
    }

    const resultado = await prisma.address.deleteMany({
      where: {
        id: direccionId,
        userId: auth.userId!,
      },
    });

    if (resultado.count === 0) {
      return NextResponse.json(
        { message: "Dirección no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      message: "Dirección eliminada correctamente",
    });

  } catch (error) {
    console.error("Error al eliminar dirección:", error);

    return NextResponse.json(
      { message: "Error al eliminar la dirección" },
      { status: 500 }
    );
  }
}
// ESTABLECER DIRECCIÓN PREDETERMINADA
export async function PATCH(
  req: Request,
  context: Contexto
) {
  const auth = await verificarUsuario(req);

  if (!auth.autorizado) {
    return auth.respuesta;
  }

  try {
    const { id } = await context.params;
    const direccionId = Number(id);

    if (!Number.isInteger(direccionId) || direccionId <= 0) {
      return NextResponse.json(
        { message: "Identificador inválido" },
        { status: 400 }
      );
    }

    const resultado = await prisma.$transaction(async (tx) => {
      const direccion = await tx.address.findFirst({
        where: {
          id: direccionId,
          userId: auth.userId!,
        },
      });

      if (!direccion) {
        return null;
      }

      // Quitamos la condición predeterminada de las demás
      await tx.address.updateMany({
        where: {
          userId: auth.userId!,
        },
        data: {
          isDefault: false,
        },
      });

      // Marcamos esta dirección como predeterminada
      return await tx.address.update({
        where: {
          id: direccionId,
        },
        data: {
          isDefault: true,
        },
      });
    });

    if (!resultado) {
      return NextResponse.json(
        { message: "Dirección no encontrada" },
        { status: 404 }
      );
    }

    return NextResponse.json(resultado);

  } catch (error) {
    console.error("Error al establecer dirección predeterminada:", error);

    return NextResponse.json(
      { message: "Error al establecer la dirección predeterminada" },
      { status: 500 }
    );
  }
}