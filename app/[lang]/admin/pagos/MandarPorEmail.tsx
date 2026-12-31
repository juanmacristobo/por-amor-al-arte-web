import type { CompraConProducto } from "@/lib/compras";
import { emailParaMandar } from "@/lib/emails";
import { CopiarTexto } from "../../componentes/CopiarTexto";
import { botonPrincipal, botonSecundario } from "../estilos";

/** Abre el correo de la admin con el mensaje ya escrito. "Copiar" es por si usa otra app de correo. */
export async function MandarPorEmail({ compra, otraVez = false }: { compra: CompraConProducto; otraVez?: boolean }) {
  const email = await emailParaMandar(compra.id, "es");
  if (!email) return null;
  return (
    <>
      <a href={email.href} className={`${otraVez ? botonSecundario : botonPrincipal} inline-flex items-center`}>
        {otraVez ? "Mandar otra vez" : "Mandar por email"}
      </a>
      <CopiarTexto texto={email.mensaje} etiqueta="Copiar mensaje" copiado="Copiado" />
    </>
  );
}
