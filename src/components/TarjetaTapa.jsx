import { FONDOS_TARJETA } from "../ajustes";

/** La foto de la tapa o, si no tiene, su dibujo sobre un fondo de color. */
export function ImagenTapa({ tapa, className = "", tamanoDibujo = "text-7xl" }) {
  const fondo = FONDOS_TARJETA[(tapa.numero ?? 0) % FONDOS_TARJETA.length];

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ backgroundColor: fondo }}>
      {tapa.foto ? (
        <img src={tapa.foto} alt="" className="absolute inset-0 size-full object-cover" />
      ) : (
        <span
          className={`absolute inset-0 grid place-items-center leading-none ${tamanoDibujo}`}
          aria-hidden="true"
        >
          {tapa.dibujo}
        </span>
      )}
    </div>
  );
}

/** Tarjeta grande de una tapa, con su número. Si recibe `onElegir`, se puede tocar. */
export default function TarjetaTapa({
  tapa,
  medalla = null,
  animarMedalla = false,
  onElegir,
  desactivada = false,
  mostrarCocinero = false,
}) {
  const contenido = (
    <>
      <div className="relative">
        <ImagenTapa tapa={tapa} className="aspect-4/3 rounded-t-[1.4rem]" />
        {tapa.numero != null && (
          <span className="absolute top-2 left-2 rounded-xl bg-tinta/90 px-3 py-0.5 text-xl font-black text-white">
            nº {tapa.numero}
          </span>
        )}
        {medalla && (
          <span
            className={`absolute -top-3 -right-3 grid size-16 place-items-center rounded-full border-4 border-papel text-4xl shadow-lg ${animarMedalla ? "sello" : ""}`}
            style={{ backgroundColor: medalla.color }}
          >
            <span aria-hidden="true">{medalla.emoji}</span>
            <span className="sr-only">Medalla de {medalla.nombre}</span>
          </span>
        )}
      </div>
      <div className="px-3 pt-2 pb-3">
        <p className="text-xl leading-snug font-bold break-words">{tapa.nombre}</p>
        {mostrarCocinero && tapa.cocinero && (
          <p className="text-lg text-tinta-suave">de {tapa.cocinero}</p>
        )}
      </div>
    </>
  );

  if (!onElegir) return <div className="tarjeta h-full">{contenido}</div>;

  return (
    <button
      type="button"
      onClick={onElegir}
      disabled={desactivada}
      className={`tarjeta block h-full w-full text-left transition-transform enabled:hover:-translate-y-1 enabled:hover:border-tomate ${medalla ? "border-tomate ring-4 ring-azafran" : ""}`}
    >
      {contenido}
    </button>
  );
}
