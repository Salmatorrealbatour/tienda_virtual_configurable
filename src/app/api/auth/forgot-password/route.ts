
import { prisma } from "@/lib/prisma";
import { createPasswordResetData } from "@/lib/password-reset";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const email = body.email;

    // 1. Validar que el correo sea un texto y no esté vacío
    if (typeof email !== "string" || !email.trim()) {
      return Response.json(
        { message: "El correo es obligatorio" },
        { status: 400 }
      );
    }

    // 2. Validar el formato del correo
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return Response.json(
        { message: "El formato del correo no es válido" },
        { status: 400 }
      );
    }

    // 3. Normalizar el correo
    const normalizedEmail = email.trim().toLowerCase();

    // 4. Buscar al usuario
    const user = await prisma.user.findUnique({
      where: {
        email: normalizedEmail,
      },
    });

    // 5. Respuesta genérica si no existe
    if (!user) {
      return Response.json({
        message:
          "Si la cuenta existe, recibirás instrucciones para recuperar tu contraseña.",
      });
    }

    // 6. Generar token, hash y expiración
    const resetData = createPasswordResetData();

    // 7. Guardar el hash y la expiración
    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        resetPasswordToken: resetData.hashedToken,
        resetPasswordExpires: resetData.expires,
      },
    });

    // 8. Construir el enlace de recuperación
    const appUrl = process.env.APP_URL;

    if (!appUrl) {
      throw new Error("APP_URL no está configurada");
    }

    const resetUrl = new URL("/reset-password", appUrl);

    resetUrl.searchParams.set("token", resetData.token);

    // 9. En el siguiente paso enviaremos resetUrl por correo
    // Nunca devolver el token en la respuesta pública.

    console.log("Enlace de recuperación preparado.");

    // 10. Respuesta pública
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
