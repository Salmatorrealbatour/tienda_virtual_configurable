import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import {
  limitarSolicitudes,
  limpiarSolicitudes,
} from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        { message: "Introduce un correo y una contraseña válidos" },
        { status: 400 }
      );
    }

    const emailNormalizado = email.trim().toLowerCase();

    // 1. Limitar intentos
    const limite = limitarSolicitudes(`login:${emailNormalizado}`);

    if (!limite.permitido) {
      return NextResponse.json(
        {
          message:
            "Demasiados intentos de inicio de sesión. Inténtalo de nuevo dentro de 15 minutos.",
        },
        { status: 429 }
      );
    }

    // 2. Buscar usuario
    const user = await prisma.user.findUnique({
      where: { email: emailNormalizado },
    });

    if (!user) {
      return NextResponse.json(
        { message: "Correo o contraseña incorrectos" },
        { status: 401 }
      );
    }

    // 3. Comprobar contraseña
    const contrasenaCorrecta = await bcrypt.compare(
      password,
      user.password
    );

    if (!contrasenaCorrecta) {
      return NextResponse.json(
        { message: "Correo o contraseña incorrectos" },
        { status: 401 }
      );
    }

    // 4. Login correcto: reiniciar el contador
    limpiarSolicitudes(`login:${emailNormalizado}`);

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      console.error("Falta configurar JWT_SECRET");

      return NextResponse.json(
        { message: "Error interno al iniciar sesión" },
        { status: 500 }
      );
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      secret,
      { expiresIn: "1d" }
    );

    const response = NextResponse.json({
      message: "Inicio de sesión correcto",
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });

    return response;
  } catch (error) {
    console.error("Error al iniciar sesión:", error);

    return NextResponse.json(
      { message: "Error interno al iniciar sesión" },
      { status: 500 }
    );
  }
}