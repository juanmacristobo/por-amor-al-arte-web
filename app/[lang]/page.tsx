import { Suspense } from "react";
import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { IDIOMAS } from "@/lib/idiomas";
import { getDB } from "@/lib/db";
import { getDiccionario, idiomaActual } from "./diccionarios";
import { agregarRegistroPrueba } from "./acciones";

// Página temporal de la Etapa 0. Comprueba idioma, login y base de datos
// en el Worker real. Se reemplaza por la home en la Etapa 1.
export default async function PruebaHumo() {
  const dic = await getDiccionario();
  const idioma = await idiomaActual();
  const t = dic.pruebaHumo;

  return (
    <main style={{ maxWidth: 560, margin: "0 auto", padding: 24, fontSize: 18, lineHeight: 1.5 }}>
      <h1>{dic.sitio.titulo}</h1>
      <p>{t.titulo}</p>

      <h2>{t.idioma}</h2>
      <p>
        {IDIOMAS.map((codigo) => (
          <Link key={codigo} href={`/${codigo}`} style={{ marginRight: 16 }}>
            {codigo === idioma ? <strong>{codigo}</strong> : codigo}
          </Link>
        ))}
      </p>

      <h2>{t.sesion}</h2>
      <Suspense fallback={<p>…</p>}>
        <Show when="signed-out">
          <p>{t.sinSesion}</p>
          <SignInButton mode="modal">
            <button style={{ fontSize: 18, padding: "10px 16px" }}>{t.entrar}</button>
          </SignInButton>
        </Show>
        <Show when="signed-in">
          <p>{t.conSesion}</p>
          <UserButton />
          <p>
            <Link href={`/${idioma}/admin`}>{t.panel}</Link>
          </p>
        </Show>
      </Suspense>

      <h2>{t.baseDeDatos}</h2>
      <Suspense fallback={<p>…</p>}>
        <ContadorD1 etiqueta={t.registros} />
      </Suspense>
      <form action={agregarRegistroPrueba}>
        <button type="submit" style={{ fontSize: 18, padding: "10px 16px" }}>
          {t.agregar}
        </button>
      </form>
    </main>
  );
}

async function ContadorD1({ etiqueta }: { etiqueta: string }) {
  const db = await getDB();
  const fila = await db
    .prepare("SELECT COUNT(*) AS total FROM prueba_humo")
    .first<{ total: number }>();
  return (
    <p>
      {etiqueta}: <strong>{fila?.total ?? 0}</strong>
    </p>
  );
}
