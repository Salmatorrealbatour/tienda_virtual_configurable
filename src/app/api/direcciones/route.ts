import {NextResponse} from "next/server";
import { prisma } from "@/lib/prisma";
import { verificarUsuario } from "@/lib/auth";


export async function GET(req: Request) {
  const auth = await verificarUsuario(req);

  if (!auth.autorizado) {
    return auth.respuesta;
  }

  try {
    const direcciones = await prisma.address.findMany({
      where: {
        userId: auth.userId!,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(direcciones);

  } catch (error) {
    console.error("Error al obtener direcciones:", error);

    return NextResponse.json(
      { message: "Error al obtener las direcciones" },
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

    const direccion = await prisma.address.create({
      data: {
        userId: auth.userId!,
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

    return NextResponse.json(direccion, { status: 201 });

  } catch (error) {
    console.error("Error al crear dirección:", error);

    return NextResponse.json(
      { message: "Error al guardar la dirección" },
      { status: 500 }
    );
  }
}
