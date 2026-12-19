import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { Copy, Eye, Share2, Trash2 } from "lucide-react";
import { TITULO } from "./ajustes";
import { PantallaCarga, PantallaError } from "./components/Estados";
import Marco from "./components/Marco";
import { ImagenTapa } from "./components/TarjetaTapa";
import { FASES, borrarTapa, cambiarFase, cerrarVotacion, empezarDeNuevo, useConcurso } from "./datos";

/** Panel del organizador: midominio.com/#/admin */
export default function AdminPanel() {
  const { cargando, error, fase, tapas, votos } = useConcurso();
  const [ocupado, setOcupado] = useState(false);
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    if (!aviso) return;
    const temporizador = setTimeout(() => setAviso(null), 6000);
    return () => clearTimeout(temporizador);
  }, [aviso]);

  if (error) return <PantallaError />;
  if (cargando) return <PantallaCarga />;

  async function hacer(accion, textoBien) {
    setOcupado(true);
    setAviso(null);
    try {
      await accion();
      setAviso({ bien: true, texto: textoBien });
    } catch (e) {
      console.error(e);
      setAviso({ bien: false, texto: `Algo ha fallado: ${e?.message ?? e}` });
    } finally {
      setOcupado(false);
    }
  }

  function abrirRegistro() {
    hacer(() => cambiarFase(FASES.REGISTRO), "📝 La familia ya puede apuntar sus tapas.");
  }

  function abrirVotacion() {
    if (
      tapas.length < 2 &&
      !window.confirm(
        `Solo hay ${tapas.length} ${tapas.length === 1 ? "tapa apuntada" : "tapas apuntadas"}. ¿Abrir la votación igualmente?`,
      )
    ) {
      return;
    }
    hacer(() => cambiarFase(FASES.VOTACION), "🗳️ ¡Votación abierta! Ya se puede votar desde los móviles.");
  }

  function cerrar() {
    const personas = votos.length === 1 ? "1 persona" : `${votos.length} personas`;
    if (!window.confirm(`Han votado ${personas}. ¿Cerrar la votación y enseñar la tapa ganadora a todos?`)) {
      return;
    }
    hacer(cerrarVotacion, "🏆 ¡Resultados publicados! Todo el mundo ve ya el podio.");
  }

  function borrar(tapa) {
    if (!window.confirm(`¿Borrar la tapa nº ${tapa.numero} «${tapa.nombre}»?`)) return;
    hacer(() => borrarTapa(tapa.id), `Tapa nº ${tapa.numero} borrada.`);
  }

  function reiniciar() {
    if (
      !window.confirm(
        "Se borrarán TODAS las tapas y TODOS los votos para empezar un concurso nuevo. ¿Seguro?",
      )
    ) {
      return;
    }
    hacer(empezarDeNuevo, "Concurso reiniciado. ¡A por el del año que viene!");
  }

  const fases = [
    {
      fase: FASES.REGISTRO,
      icono: "📝",
      titulo: "1. Apuntar tapas",
      texto: "Cada uno apunta su tapa desde el móvil.",
      boton: "Abrir el registro de tapas",
      clase: "boton-secundario",
      accion: abrirRegistro,
    },
    {
      fase: FASES.VOTACION,
      icono: "🗳️",
      titulo: "2. Votar",
      texto: "Cada persona da su oro, su plata y su bronce.",
      boton: fase === FASES.FINAL ? "Volver a abrir la votación" : "Abrir la votación",
      clase: "boton-exito",
      accion: abrirVotacion,
    },
    {
      fase: FASES.FINAL,
      icono: "🏆",
      titulo: "3. Ganadora",
      texto: "Se cuentan los votos y todo el mundo ve el podio.",
      boton: "Cerrar la votación y enseñar la ganadora",
      clase: "boton-principal",
      accion: cerrar,
    },
  ];

  return (
    <Marco fase={fase} subtitulo="Panel del organizador">
      {aviso && (
        <div
          role={aviso.bien ? "status" : "alert"}
          className={`aparecer fixed inset-x-4 top-4 z-20 mx-auto max-w-xl rounded-2xl border-3 p-4 text-center text-xl font-bold shadow-xl ${
            aviso.bien
              ? "border-aceituna bg-aceituna-claro text-aceituna-oscuro"
              : "border-tomate bg-tomate-claro text-tomate-oscuro"
          }`}
        >
          {aviso.texto}
        </div>
      )}

      <section className="tarjeta p-5 sm:p-6" aria-labelledby="titulo-fases">
        <h2 id="titulo-fases" className="text-3xl font-black">
          ¿Qué ve ahora la familia?
        </h2>
        <ol className="mt-4 grid gap-3">
          {fases.map((paso) => {
            const activa = paso.fase === fase;
            return (
              <li
                key={paso.fase}
                className={`rounded-2xl border-3 p-4 ${activa ? "border-tomate bg-tomate-claro" : "border-borde bg-white"}`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-4xl leading-none" aria-hidden="true">
                    {paso.icono}
                  </span>
                  <div className="flex-1">
                    <p className="text-xl font-black">
                      {paso.titulo}
                      {activa && (
                        <span className="ml-2 inline-block rounded-full bg-tomate px-3 py-0.5 align-middle text-base text-white">
                          AHORA
                        </span>
                      )}
                    </p>
                    <p className="text-lg text-tinta-suave">{paso.texto}</p>
                  </div>
                </div>
                {!activa && (
                  <button
                    type="button"
                    className={`boton ${paso.clase} mt-3 w-full`}
                    onClick={paso.accion}
                    disabled={ocupado}
                  >
                    {paso.boton}
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      <InvitarFamilia />

      <section className="tarjeta mt-6 p-5 sm:p-6" aria-labelledby="titulo-votos">
        <h2 id="titulo-votos" className="flex items-center gap-3 text-3xl font-black">
          Han votado
          <span className="rounded-full bg-tinta px-3 py-0.5 font-sans text-2xl text-white">{votos.length}</span>
        </h2>
        {votos.length === 0 ? (
          <p className="mt-2 text-lg text-tinta-suave">Todavía no ha votado nadie.</p>
        ) : (
          <ul className="mt-4 flex flex-wrap gap-2">
            {[...votos]
              .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
              .map((voto) => (
                <li
                  key={voto.id}
                  className="rounded-full border-2 border-aceituna bg-aceituna-claro px-3 py-1 text-lg font-bold text-aceituna-oscuro"
                >
                  <span aria-hidden="true">✅ </span>
                  {voto.nombre}
                </li>
              ))}
          </ul>
        )}
      </section>

      <section className="tarjeta mt-6 p-5 sm:p-6" aria-labelledby="titulo-tapas">
        <h2 id="titulo-tapas" className="flex items-center gap-3 text-3xl font-black">
          Tapas apuntadas
          <span className="rounded-full bg-tinta px-3 py-0.5 font-sans text-2xl text-white">{tapas.length}</span>
        </h2>
        {tapas.length === 0 ? (
          <p className="mt-2 text-lg text-tinta-suave">Todavía no hay ninguna.</p>
        ) : (
          <ul className="mt-2 divide-y-2 divide-borde">
            {tapas.map((tapa) => (
              <li key={tapa.id} className="flex items-center gap-3 py-3">
                <ImagenTapa tapa={tapa} className="size-16 shrink-0 rounded-xl" tamanoDibujo="text-4xl" />
                <div className="min-w-0 flex-1">
                  <p className="text-xl leading-snug font-bold">
                    nº {tapa.numero} · {tapa.nombre}
                  </p>
                  <p className="text-lg text-tinta-suave">de {tapa.cocinero}</p>
                </div>
                <button
                  type="button"
                  className="boton boton-peligro min-h-14 shrink-0 px-3"
                  onClick={() => borrar(tapa)}
                  disabled={ocupado}
                  aria-label={`Borrar la tapa nº ${tapa.numero}`}
                >
                  <Trash2 className="size-6 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline" aria-hidden="true">
                    Borrar
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        className="mt-10 rounded-3xl border-3 border-dashed border-tomate/50 p-5 sm:p-6"
        aria-labelledby="titulo-reiniciar"
      >
        <h2 id="titulo-reiniciar" className="text-2xl font-black text-tomate-oscuro">
          Empezar un concurso nuevo
        </h2>
        <p className="mt-1 text-lg">Borra todas las tapas y los votos. Para el año que viene.</p>
        <button
          type="button"
          className="boton boton-peligro mt-4 w-full"
          onClick={reiniciar}
          disabled={ocupado}
        >
          <Trash2 className="size-7 shrink-0" aria-hidden="true" />
          Borrar todo y empezar de cero
        </button>
      </section>

      <p className="mt-10 text-center">
        <Link to="/" className="boton boton-secundario">
          <Eye className="size-7 shrink-0" aria-hidden="true" />
          Ver lo que ve la familia
        </Link>
      </p>
    </Marco>
  );
}

function InvitarFamilia() {
  const enlace = `${window.location.origin}${window.location.pathname}`;
  const esMiOrdenador = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  const puedeCompartir = typeof navigator.share === "function";
  const [qr, setQr] = useState("");
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let sigue = true;
    QRCode.toDataURL(enlace, { width: 560, margin: 1, color: { dark: "#2a1a12", light: "#fffdf8" } })
      .then((imagen) => sigue && setQr(imagen))
      .catch((e) => console.error(e));
    return () => {
      sigue = false;
    };
  }, [enlace]);

  async function compartir() {
    if (puedeCompartir) {
      try {
        await navigator.share({ title: TITULO, text: "¡Entra aquí para apuntar tu tapa y votar!", url: enlace });
      } catch {
        // Se ha cancelado: no pasa nada.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(enlace);
      setCopiado(true);
    } catch {
      window.prompt("Copia este enlace:", enlace);
    }
  }

  return (
    <section className="tarjeta mt-6 p-5 text-center sm:p-6" aria-labelledby="titulo-invitar">
      <h2 id="titulo-invitar" className="text-3xl font-black">
        Invitar a la familia
      </h2>
      <p className="mt-1 text-lg text-tinta-suave">
        Que apunten la cámara del móvil a este código, o mándales el enlace por WhatsApp.
      </p>
      {qr && (
        <img
          src={qr}
          alt={`Código QR para entrar en ${enlace}`}
          className="mx-auto mt-4 w-64 max-w-full rounded-2xl border-3 border-tinta"
        />
      )}
      <p className="mt-3 text-lg font-bold break-all">{enlace}</p>
      {esMiOrdenador && (
        <p className="mt-1 text-base text-tinta-suave">
          (Ahora es la dirección de tu ordenador; cuando publiques la web saldrá la buena).
        </p>
      )}
      <button type="button" className="boton boton-secundario mt-4 w-full" onClick={compartir}>
        {puedeCompartir ? (
          <Share2 className="size-7 shrink-0" aria-hidden="true" />
        ) : (
          <Copy className="size-7 shrink-0" aria-hidden="true" />
        )}
        {puedeCompartir ? "Compartir el enlace" : copiado ? "¡Enlace copiado!" : "Copiar el enlace"}
      </button>
    </section>
  );
}
