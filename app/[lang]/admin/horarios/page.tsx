import { asegurarAdmin } from "@/lib/admin";
import { Proximamente } from "../Proximamente";

export default async function Pagina() {
  await asegurarAdmin();
  return (
    <Proximamente
      titulo="Horarios"
      texto="Acá vas a cargar los horarios de las clases presenciales y marcar cuáles tienen lugar."
      etapa={3}
    />
  );
}
