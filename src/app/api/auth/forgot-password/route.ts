
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { createPasswordResetData } from "@/lib/password-reset";
import { limitarSolicitudes } from "@/lib/rate-limit";


const resend = new Resend(process.env.RESEND_API_KEY);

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

    const baseUrl = process.env.APP_URL ?? "http://localhost:3000";
    const resetUrl = `${baseUrl}/restablecer-password?token=${token}`;

    try {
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
    console.error("Error en forgot-password:", error);

    return NextResponse.json(
      { message: GENERIC_MESSAGE },
      { status: 500 }
    );
  }
}
