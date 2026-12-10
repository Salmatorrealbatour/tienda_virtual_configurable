import { NextResponse } from "next/server";
import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { createPasswordResetData } from "@/lib/password-reset";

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

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      select: { id: true, email: true },
    });

    // Misma respuesta exista o no el usuario, para no revelar qué correos están registrados
    if (!user) {
      return NextResponse.json({ message: GENERIC_MESSAGE });
    }

    const { token, hashedToken, expires } = createPasswordResetData();

    // Guardar solo el hash; esto también invalida cualquier token anterior
    await prisma.user.update({
      where: { id: user.id },
      data: {
        resetPasswordToken: hashedToken,
        resetPasswordExpires: expires,
      },
    });

    // La URL sale de la configuración, nunca de las cabeceras de la petición
    const baseUrl = process.env.APP_URL ?? "http://localhost:3000";
    const resetUrl = `${baseUrl}/restablecer-password?token=${token}`;

    await resend.emails.send({
      from: "Atelier <onboarding@resend.dev>",
      to: user.email,
      subject: "Recupera tu contraseña",
      html: `
        <p>Hemos recibido una solicitud para restablecer tu contraseña.</p>
        <p><a href="${resetUrl}">Restablecer contraseña</a></p>
        <p>El enlace caduca en 15 minutos. Si no lo pediste tú, ignora este correo.</p>
      `,
    });

    return NextResponse.json({ message: GENERIC_MESSAGE });
  } catch (error) {
    console.error("Error en forgot-password:", error);
    return NextResponse.json({ message: GENERIC_MESSAGE });
  }
}