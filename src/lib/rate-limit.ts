const solicitudes = new Map<string, number[]>();

const LIMITE = 3;
const VENTANA_MS = 15 * 60 * 1000;

export function limitarSolicitudes(clave: string) {
  const ahora = Date.now();

  const historial = solicitudes.get(clave) ?? [];

  const solicitudesRecientes = historial.filter(
    (timestamp) => ahora - timestamp < VENTANA_MS
  );

  if (solicitudesRecientes.length >= LIMITE) {
    solicitudes.set(clave, solicitudesRecientes);

    return {
      permitido: false,
      restantes: 0,
    };
  }

  solicitudesRecientes.push(ahora);
  solicitudes.set(clave, solicitudesRecientes);

  return {
    permitido: true,
    restantes: LIMITE - solicitudesRecientes.length,
  };
}

export function limpiarSolicitudes(clave: string) {
  solicitudes.delete(clave);
}