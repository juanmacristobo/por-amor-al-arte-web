import { asegurarAdmin } from "@/lib/admin";
import { Proximamente } from "../Proximamente";

export default async function Pagina() {
  await asegurarAdmin();
  return (
    <Proximamente
      titulo="Patrones"
      texto="Acá vas a cargar tus patrones: fotos, textos, el PDF y los videos o links que quieras sumar."
      etapa={4}
    />
  );
}
