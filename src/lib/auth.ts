
import { jwtVerify } from "jose";
import { NextResponse } from "next/server";

// Tipos de respuesta de autenticación
type AuthAdmin =
  | { autorizado: true; respuesta: null }
  | { autorizado: false; respuesta: NextResponse };

type AuthUsuario =
  | { autorizado: true; userId: number; respuesta: null }
  | { autorizado: false; userId: null; respuesta: NextResponse };

// VERIFICAR ADMINISTRADOR
export async function verificarAdministrador(
  req: Request
): Promise<AuthAdmin> {
  try {
    const token = req.headers
      .get("cookie")
      ?.split("; ")
      .find((cookie) => cookie.startsWith("token="))
      ?.split("=")
      .slice(1)
      .join("=");

    if (!token) {
      return {
        autorizado: false,
        respuesta: NextResponse.json(
          { message: "No autorizado" },
          { status: 401 }
        ),
      };
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("Falta configurar JWT_SECRET");
    }

    const clave = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, clave);

    if (payload.role !== "ADMIN") {
      return {
        autorizado: false,
        respuesta: NextResponse.json(
          { message: "No tienes permisos de administrador" },
          { status: 403 }
        ),
      };
    }

    return {
      autorizado: true,
      respuesta: null,
    };
  } catch (error) {
    console.error("Error de autenticación:", error);

    return {
      autorizado: false,
      respuesta: NextResponse.json(
        { message: "Token inválido o error de autenticación" },
        { status: 401 }
      ),
    };
  }
}

// VERIFICAR USUARIO
export async function verificarUsuario(
  req: Request
): Promise<AuthUsuario> {
  try {
    const token = req.headers
      .get("cookie")
      ?.split(";")
      .find((cookie) => cookie.trim().startsWith("token="))
      ?.trim()
      .slice("token=".length);

    if (!token) {
      return {
        autorizado: false,
        userId: null,
        respuesta: NextResponse.json(
          { message: "No autorizado" },
          { status: 401 }
        ),
      };
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("Falta configurar JWT_SECRET");
    }

    const clave = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, clave);

    if (typeof payload.id !== "number") {
      throw new Error("Token sin identificador de usuario válido");
    }

    return {
      autorizado: true,
      userId: payload.id,
      respuesta: null,
    };
  } catch (error) {
    console.error("Error verificando usuario:", error);

    return {
      autorizado: false,
      userId: null,
      respuesta: NextResponse.json(
        { message: "Token inválido o sesión expirada" },
        { status: 401 }
      ),
    };
  }
}
