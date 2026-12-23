import { Resend } from "resend";
import { storeConfig } from "@/store.config";

let cliente: Resend | null = null;

// El cliente se crea la primera vez que se necesita, no al cargar el archivo,
// para que el build no falle si todavía no existe RESEND_API_KEY.
function getResend() {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("Falta configurar RESEND_API_KEY");
  }

  cliente ??= new Resend(apiKey);
  return cliente;
}

export async function sendPasswordResetEmail(
  email: string,
  token: string
) {
  const appUrl = process.env.APP_URL;

  if (!appUrl) {
    throw new Error("Falta configurar APP_URL");
  }

  const resetUrl = `${appUrl}/restablecer-password?token=${token}`;

  const { data, error } = await getResend().emails.send({
    from: `${storeConfig.name} <onboarding@resend.dev>`,
    to: email,
    subject: `Recuperación de contraseña | ${storeConfig.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; background-color: #f5f1e9; padding: 40px; text-align: center;">
        <h1 style="letter-spacing: 8px; font-family: serif;">${storeConfig.name}</h1>

        <h2>Recupera tu contraseña</h2>

        <p>
          Hemos recibido una solicitud para restablecer la contraseña
          de tu cuenta.
        </p>

        <p>
          Haz clic en el siguiente botón para crear una nueva contraseña:
        </p>

        <a
          href="${resetUrl}"
          style="
            display: inline-block;
            background-color: #171717;
            color: #ffffff;
            padding: 15px 30px;
            text-decoration: none;
            margin: 20px;
          "
        >
          RESTABLECER CONTRASEÑA
        </a>

        <p>
          Este enlace caduca en 15 minutos.
        </p>

        <p>
          Si no solicitaste este cambio, puedes ignorar este correo.
        </p>

        <hr style="margin: 30px 0;">

        <p style="color: #777; font-size: 12px;">
          ${storeConfig.name} · Recuperación segura de cuenta
        </p>
      </div>
    `,
  });

  if (error) {
    console.error("Error enviando email:", error);
    throw new Error("No se pudo enviar el correo");
  }

  return data;
}