import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { hashResetToken } from "@/lib/password-reset";

const ENLACE_INVALIDO = "El enlace es inválido o ha caducado.";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token, password } = body;

    if (
      typeof token !== "string" ||
      typeof password !== "string" ||
      !token.trim() ||
      password.length < 8 ||
      password.length > 72
    ) {
      return NextResponse.json(
        {
          message:
            "Datos inválidos. La contraseña debe tener entre 8 y 72 caracteres.",
        },
        { status: 400 }
      );
    }

    const hashedToken = hashResetToken(token);

    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return NextResponse.json({ message: ENLACE_INVALIDO }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Repetimos la condición del token en el update: si dos peticiones
    // llegan a la vez con el mismo enlace, solo una consigue cambiar la fila.
    const resultado = await prisma.user.updateMany({
      where: {
        id: user.id,
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
          gt: new Date(),
        },
      },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    if (resultado.count !== 1) {
      return NextResponse.json({ message: ENLACE_INVALIDO }, { status: 400 });
    }

    return NextResponse.json({
      message:
        "Contraseña restablecida correctamente. Ya puedes iniciar sesión.",
    });
  } catch (error) {
    console.error("Error al restablecer contraseña:", error);

    return NextResponse.json(
      { message: "Ha ocurrido un error. Inténtalo más tarde." },
      { status: 500 }
    );
  }
}
