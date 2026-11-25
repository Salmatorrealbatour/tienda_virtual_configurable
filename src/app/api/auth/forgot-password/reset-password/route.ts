import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { hashResetToken } from "@/lib/password-reset";

export async function POST(req: Request) {
  try {
    const { token, password } = await req.json();

    // 1. Validar los datos recibidos
    if (
      typeof token !== "string" ||
      typeof password !== "string" ||
      !token.trim() ||
      password.length < 8 ||
      password.length > 72
    ) {
      return NextResponse.json(
        { message: "Datos inválidos. La contraseña debe tener entre 8 y 72 caracteres." },
        { status: 400 }
      );
    }

    // 2. Convertir el token original en su hash
    const hashedToken = hashResetToken(token);

    // 3. Buscar el usuario con el token y comprobar expiración
    const user = await prisma.user.findFirst({
      where: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: {
          gt: new Date(),
        },
      },
    });

    if (!user) {
      return NextResponse.json(
        { message: "El enlace es inválido o ha caducado." },
        { status: 400 }
      );
    }

    // 4. Encriptar la nueva contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // 5. Actualizar contraseña e invalidar el token
    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        password: hashedPassword,
        resetPasswordToken: null,
        resetPasswordExpires: null,
      },
    });

    // 6. Respuesta
    return NextResponse.json({
      message: "Contraseña restablecida correctamente. Ya puedes iniciar sesión.",
    });
  } catch (error) {
    console.error("Error al restablecer contraseña:", error);

    return NextResponse.json(
      { message: "Ha ocurrido un error. Inténtalo más tarde." },
      { status: 500 }
    );
  }
}