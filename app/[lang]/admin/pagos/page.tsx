import { asegurarAdmin } from "@/lib/admin";
import { Proximamente } from "../Proximamente";

export default async function Pagina() {
  await asegurarAdmin();
  return (
    <Proximamente
      titulo="Pagos"
      texto="Acá vas a ver las compras por transferencia o efectivo que esperan tu confirmación. Cuando te llegue la plata, tocás «Aprobar» y la compradora recibe acceso."
      etapa={6}
    />
  );
}
