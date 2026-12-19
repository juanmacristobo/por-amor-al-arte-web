import { Suspense } from "react";
import { esAdmin } from "@/lib/admin";
import { getDiccionario } from "../diccionarios";

// Etapa 0: comprueba que solo la administradora puede ver el panel.
// El rol se verifica acá, en el servidor; el proxy no bloquea nada.
export default async function Admin() {
  const dic = await getDiccionario();

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: 24, fontSize: 18 }}>
      <h1>{dic.admin.titulo}</h1>
      <Suspense fallback={<p>…</p>}>
        <Acceso bienvenida={dic.admin.bienvenida} sinPermiso={dic.admin.sinPermiso} />
      </Suspense>
    </main>
  );
}

async function Acceso({ bienvenida, sinPermiso }: { bienvenida: string; sinPermiso: string }) {
  return <p>{(await esAdmin()) ? bienvenida : sinPermiso}</p>;
}
