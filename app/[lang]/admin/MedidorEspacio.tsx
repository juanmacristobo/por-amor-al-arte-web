import { ESPACIO_GRATIS, UMBRAL_AVISO, UMBRAL_FRENO, espacioUsado, formatearBytes } from "@/lib/archivos";

// Una línea con el espacio usado en R2: solo llama la atención cuando hace falta. Avisa en rosa desde 8 GB y frena a los 9,5 GB.
export async function MedidorEspacio() {
  const usado = await espacioUsado();
  const porcentaje = Math.min(100, (usado / ESPACIO_GRATIS) * 100);
  const frenado = usado >= UMBRAL_FRENO;
  const aviso = usado >= UMBRAL_AVISO;

  return (
    <div className={aviso ? "rounded-lg bg-rosa px-4 py-4 sm:px-5" : "text-base text-musgo-suave"}>
      <p className={aviso ? "font-medium" : ""}>
        Archivos: usás {formatearBytes(usado)} de {formatearBytes(ESPACIO_GRATIS)} gratis.
      </p>
      <div
        role="progressbar"
        aria-label="Espacio usado"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(porcentaje)}
        className="mt-2 h-2 max-w-md overflow-hidden rounded-full bg-lino"
      >
        <div className="h-full rounded-full bg-oliva-hondo" style={{ width: `${Math.max(porcentaje, 1)}%` }} />
      </div>
      {frenado ? (
        <p className="mt-3 font-medium">
          Llegaste al límite: no se pueden subir más archivos. Borrá PDFs o patrones que ya no uses para liberar
          espacio.
        </p>
      ) : aviso ? (
        <p className="mt-3 font-medium">
          Te queda poco espacio. Cuando llegues a {formatearBytes(UMBRAL_FRENO)} no se van a poder subir más archivos.
        </p>
      ) : null}
    </div>
  );
}
