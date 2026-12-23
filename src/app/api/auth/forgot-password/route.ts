import { NextResponse } from "next/server";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { createPasswordResetData } from "@/lib/password-reset";
import { limitarSolicitudes } from "@/lib/rate-limit";

const GENERIC_MESSAGE =
  "Si el correo existe, te hemos enviado instrucciones para recuperar tu contraseña.";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (typeof email !== "string" || !email.trim()) {
      return NextResponse.json(
        { message: "Introduce un correo válido." },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { message: "El formato del correo no es válido." },
        { status: 400 }
      );
    }

    const limite = limitarSolicitudes(normalizedEmail);

    if (!limite.permitido) {
      return NextResponse.json(
        {
          message:
            "Has realizado demasiadas solicitudes. Inténtalo de nuevo dentro de 15 minutos.",
        },
        { status: 429 }
      );
    }

    // Comprobamos la configuración antes de crear ningún token.
    // Al usuario siempre le respondemos lo mismo, exista o no el correo
    // y funcione o no el envío, para no revelar qué cuentas existen.
    const apiKey = process.env.RESEND_API_KEY;
    const baseUrl =
      process.env.APP_URL ??
      (process.env.NODE_ENV === "production"
        ? undefined
        : "http://localhost:3000");

    if (!apiKey || !baseUrl) {
      console.error(
        "Falta configurar RESEND_API_KEY o APP_URL para enviar el correo de recuperación"
      );
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    const { token, hashedToken, expires } = createPasswordResetData();

    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: expires,
      },
    });

    const resetUrl = `${baseUrl}/restablecer-password?token=${token}`;

    try {
      // El cliente se crea aquí, al recibir la petición, y no al cargar el archivo
      const resend = new Resend(apiKey);

      const result = await resend.emails.send({
        from: "Atelier <onboarding@resend.dev>",
        to: user.email,
        subject: "Recupera tu contraseña",
        html: `
          <p>Hemos recibido una solicitud para restablecer tu contraseña.</p>
          <p><a href="${resetUrl}">Restablecer contraseña</a></p>
          <p>El enlace caduca en 15 minutos. Si no lo pediste tú, ignora este correo.</p>
        `,
      });

      if (result.error) {
        throw new Error(result.error.message);
      }
    } catch (emailError) {
      // Si el correo no sale, no dejamos un token válido que nadie recibió
      await prisma.user.update({
        where: { id: user.id },
        data: {
          resetPasswordToken: null,
          resetPasswordExpires: null,
        },
      });

      throw emailError;
    }

    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (error) {
    // El error real queda en el registro del servidor,
    // pero la respuesta es la misma que si todo hubiera ido bien.
    console.error("Error en forgot-password:", error);

    return NextResponse.json({ message: GENERIC_MESSAGE });
  }
}