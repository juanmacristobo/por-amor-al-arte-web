import { asegurarAdmin } from "@/lib/admin";
import { Proximamente } from "../Proximamente";

export default async function Pagina() {
  await asegurarAdmin();
  return (
    <Proximamente
      titulo="Cursos"
      texto="Acá vas a armar tus cursos grabados, con sus módulos y clases."
      etapa={8}
    />
  );
}
