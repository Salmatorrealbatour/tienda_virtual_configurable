import { sendPasswordResetEmail } from "@/lib/email";
import { prisma } from "@/lib/prisma";
import { createPasswordResetData } from "@/lib/password-reset";
import { limitarSolicitudes } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = body.email;

    if (typeof email !== "string" || !email.trim()) {
      return Response.json(
        { message: "El correo es obligatorio" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return Response.json(
        { message: "El formato del correo no es válido" },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const limite = limitarSolicitudes(normalizedEmail);

    if (!limite.permitido) {
      return Response.json(
        {
          message:
            "Has realizado demasiadas solicitudes. Inténtalo de nuevo dentro de 15 minutos.",
        },
        { status: 429 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    if (!user) {
      return Response.json({
        message:
          "Si la cuenta existe, recibirás instrucciones para recuperar tu contraseña.",
      });
    }

    const resetData = createPasswordResetData();

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        resetPasswordToken: resetData.hashedToken,
        resetPasswordExpires: resetData.expires,
      },
    });

    try {
      await sendPasswordResetEmail(user.email, resetData.token);
    } catch (emailError) {
      // Si falla el envío, invalidamos el token generado.

      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
      });

      throw emailError;
    }

    return Response.json({
      message:
        "Si la cuenta existe, recibirás instrucciones para recuperar tu contraseña.",
    });
  } catch (error) {
    console.error("Error en recuperación de contraseña:", error);

    return Response.json(
      { message: "Ha ocurrido un error. Inténtalo más tarde." },
      { status: 500 }
    );
  }
}