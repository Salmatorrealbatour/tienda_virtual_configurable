import { storeConfig } from "@/store.tsconfig";

// Todo en céntimos
export function calcularEnvio(subtotalCentimos: number): number {
  const coste = Math.round(storeConfig.shipping.cost * 100);
  const gratisDesde = Math.round(storeConfig.shipping.freeFrom * 100);
  return subtotalCentimos >= gratisDesde ? 0 : coste;
}

// IVA contenido en un importe que ya lo incluye
export function ivaIncluido(totalCentimos: number): number {
  const tasa = storeConfig.taxRate;
  return Math.round(totalCentimos - totalCentimos / (1 + tasa));
}