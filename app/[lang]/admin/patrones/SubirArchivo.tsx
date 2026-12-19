"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  productoId: number;
  tipo: "pdf" | "portada" | "material";
  claseId?: number;
  idioma?: string;
  texto: string;
};

const LADO_MAXIMO = 1600; // px: alcanza para verse nítida en cualquier pantalla

// Achica la foto en el mismo celular antes de subirla: una foto de iPhone pesa
// 3-5 MB y así queda en unos 300 KB. También corrige la orientación.
async function achicarFoto(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext("2d")!.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  imagen.close();
  return new Promise((resolver, rechazar) =>
    lienzo.toBlob((blob) => (blob ? resolver(blob) : rechazar(new Error("No pude procesar la foto."))), "image/jpeg", 0.85),
  );
}

export function SubirArchivo({ productoId, tipo, idioma, claseId, texto }: Props) {
  const entrada = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [estado, setEstado] = useState<{ subiendo: boolean; error?: string }>({ subiendo: false });

  async function subir(archivo: File) {
    setEstado({ subiendo: true });
    try {
      let cuerpo: Blob = archivo;
      let tipoContenido = archivo.type;
      if (tipo === "portada") {
        cuerpo = await achicarFoto(archivo);
        tipoContenido = "image/jpeg";
      } else if (archivo.type !== "application/pdf") {
        throw new Error("Elegí un archivo PDF.");
      }

      const parametros = new URLSearchParams({ tipo, producto: String(productoId), nombre: archivo.name });
      if (idioma) parametros.set("idioma", idioma);
      if (claseId) parametros.set("clase", String(claseId));
      const respuesta = await fetch(`/api/admin/subir?${parametros}`, {
        method: "PUT",
        headers: { "Content-Type": tipoContenido },
        body: cuerpo,
      });
      const resultado = (await respuesta.json().catch(() => null)) as { ok: boolean; mensaje?: string } | null;
      if (!respuesta.ok || !resultado?.ok) {
        const detalle =
          respuesta.status === 413 ? "El archivo es demasiado grande (más de 100 MB)." : `No se pudo subir (error ${respuesta.status}). Probá de nuevo.`;
        throw new Error(resultado?.mensaje ?? detalle);
      }

      setEstado({ subiendo: false });
      router.refresh();
    } catch (e) {
      setEstado({
        subiendo: false,
        error: e instanceof TypeError ? "Se cortó la conexión mientras subía. Revisá internet y probá de nuevo." : e instanceof Error ? e.message : "No se pudo subir.",
      });
    } finally {
      if (entrada.current) entrada.current.value = "";
    }
  }

  return (
    <div>
      <input
        ref={entrada}
        type="file"
        accept={tipo === "portada" ? "image/*" : "application/pdf"}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          const archivo = e.target.files?.[0];
          if (archivo) void subir(archivo);
        }}
      />
      <button
        type="button"
        disabled={estado.subiendo}
        onClick={() => entrada.current?.click()}
        className="min-h-12 rounded-full border-2 border-chocolate bg-white px-5 font-medium hover:bg-rubor disabled:opacity-60"
      >
        {estado.subiendo ? "Subiendo…" : texto}
      </button>
      {estado.error && (
        <p role="alert" className="mt-2 font-medium text-red-800">
          {estado.error}
        </p>
      )}
    </div>
  );
}
