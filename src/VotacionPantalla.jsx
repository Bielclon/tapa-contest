import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Pencil, UserPlus } from "lucide-react";
import { MEDALLAS } from "./ajustes";
import TarjetaTapa, { ImagenTapa } from "./components/TarjetaTapa";
import { guardarVoto, idVotante } from "./datos";

const CLAVE_NOMBRE = "concurso-tapas:nombre";

function leerNombre() {
  try {
    return localStorage.getItem(CLAVE_NOMBRE) ?? "";
  } catch {
    return "";
  }
}

function recordarNombre(nombre) {
  try {
    if (nombre) localStorage.setItem(CLAVE_NOMBRE, nombre);
    else localStorage.removeItem(CLAVE_NOMBRE);
  } catch {
    // Si el navegador no deja guardar nada, simplemente no se recuerda el nombre.
  }
}

/** Al aparecer un paso nuevo, lo lleva arriba de la pantalla y pone ahí el foco. */
function useMostrarPaso() {
  const seccion = useRef(null);
  const titulo = useRef(null);

  useEffect(() => {
    const suave = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    seccion.current?.scrollIntoView({ behavior: suave ? "smooth" : "auto", block: "start" });
    titulo.current?.focus({ preventScroll: true });
  }, []);

  return { seccion, titulo };
}

/** Fase 2: cada persona da su oro, su plata y su bronce. Una pregunta en cada pantalla. */
export default function VotacionPantalla({ tapas, votos }) {
  const [nombre, setNombre] = useState(leerNombre);
  const [eleccion, setEleccion] = useState(null); // null = ahora mismo no está eligiendo
  const [enviado, setEnviado] = useState(null); // el voto recién enviado, por si la base de datos tarda en avisar

  const porId = new Map(tapas.map((tapa) => [tapa.id, tapa]));
  const cuantas = Math.min(MEDALLAS.length, tapas.length);
  const miVoto = nombre
    ? (votos.find((voto) => voto.id === idVotante(nombre)) ??
      (enviado?.nombre === nombre ? enviado : null))
    : null;

  function cambiarDePersona() {
    recordarNombre("");
    setNombre("");
    setEleccion(null);
    setEnviado(null);
  }

  if (cuantas === 0) {
    return (
      <section className="tarjeta p-8 text-center">
        <p className="text-6xl" aria-hidden="true">
          🍽️
        </p>
        <h2 className="mt-2 text-3xl font-black">Todavía no hay tapas para votar</h2>
        <p className="mt-3 text-xl">En cuanto se apunten, podrás votar desde aquí.</p>
      </section>
    );
  }

  if (!nombre) {
    return (
      <PasoNombre
        cuantas={cuantas}
        onListo={(nuevo) => {
          recordarNombre(nuevo);
          setNombre(nuevo);
          setEleccion(null);
        }}
      />
    );
  }

  if (eleccion === null && miVoto) {
    return (
      <PasoHecho
        nombre={nombre}
        ranking={miVoto.ranking ?? []}
        porId={porId}
        onCambiar={() => setEleccion([])}
        onOtraPersona={cambiarDePersona}
      />
    );
  }

  const elegidas = (eleccion ?? []).filter((id) => porId.has(id));

  if (elegidas.length < cuantas) {
    const posicion = elegidas.length;
    const volver =
      posicion > 0
        ? { texto: "Volver atrás", accion: () => setEleccion(elegidas.slice(0, -1)) }
        : miVoto
          ? { texto: "Dejar mi voto como estaba", accion: () => setEleccion(null) }
          : { texto: `No soy ${nombre}`, accion: cambiarDePersona };

    return (
      <PasoElegir
        key={posicion}
        posicion={posicion}
        cuantas={cuantas}
        elegidas={elegidas}
        tapas={tapas}
        porId={porId}
        volver={volver}
        onElegir={(id) => setEleccion([...elegidas, id])}
      />
    );
  }

  return (
    <PasoRevisar
      nombre={nombre}
      elegidas={elegidas}
      porId={porId}
      onCambiar={() => setEleccion([])}
      onEnviado={(ranking) => {
        setEnviado({ nombre, ranking });
        setEleccion(null);
      }}
    />
  );
}

function PasoNombre({ cuantas, onListo }) {
  const [valor, setValor] = useState("");
  const [falta, setFalta] = useState(false);

  function empezar(evento) {
    evento.preventDefault();
    const limpio = valor.trim();
    if (!limpio) {
      setFalta(true);
      return;
    }
    onListo(limpio);
  }

  return (
    <form onSubmit={empezar} noValidate className="tarjeta p-6 text-center sm:p-8">
      <p className="text-6xl" aria-hidden="true">
        🗳️
      </p>
      <h2 className="mt-2 text-3xl font-black sm:text-4xl">¡Hora de votar!</h2>
      <p className="mx-auto mt-3 max-w-md text-xl">
        {cuantas === 1 ? "Elige tu tapa favorita." : `Vas a elegir tus ${cuantas} tapas favoritas:`}
      </p>
      {cuantas > 1 && (
        <p className="mt-2 flex justify-center gap-3 text-5xl" aria-hidden="true">
          {MEDALLAS.slice(0, cuantas).map((medalla) => (
            <span key={medalla.nombre}>{medalla.emoji}</span>
          ))}
        </p>
      )}

      <label htmlFor="nombre-votante" className="mt-8 mb-2 block text-left text-2xl font-bold">
        ¿Cómo te llamas?
      </label>
      <input
        id="nombre-votante"
        className="campo"
        value={valor}
        onChange={(e) => {
          setValor(e.target.value);
          setFalta(false);
        }}
        placeholder="Escribe tu nombre"
        maxLength={40}
        autoComplete="given-name"
        enterKeyHint="go"
        aria-invalid={falta}
        aria-describedby={falta ? "falta-nombre" : undefined}
      />
      {falta && (
        <p id="falta-nombre" role="alert" className="mt-2 text-left text-xl font-bold text-tomate-oscuro">
          <span aria-hidden="true">⚠️ </span>Escribe tu nombre para poder votar.
        </p>
      )}

      <button type="submit" className="boton boton-principal mt-6 w-full text-xl sm:text-2xl">
        Empezar a votar
        <ArrowRight className="size-8 shrink-0" strokeWidth={3} aria-hidden="true" />
      </button>
    </form>
  );
}

function PasoElegir({ posicion, cuantas, elegidas, tapas, porId, volver, onElegir }) {
  const medalla = MEDALLAS[posicion];
  const [marcada, setMarcada] = useState(null);
  const temporizador = useRef(null);
  const { seccion, titulo } = useMostrarPaso();

  useEffect(() => () => clearTimeout(temporizador.current), []);

  function elegir(id) {
    if (marcada) return;
    setMarcada(id);
    // Un momento para ver cómo la medalla cae sobre la tapa, y a la siguiente pregunta.
    temporizador.current = setTimeout(() => onElegir(id), 650);
  }

  const conMarcada = marcada ? [...elegidas, marcada] : elegidas;

  return (
    <section ref={seccion} aria-labelledby="pregunta-voto" className="scroll-mt-4">
      <ProgresoMedallas cuantas={cuantas} elegidas={conMarcada} porId={porId} posicion={posicion} />

      <h2
        id="pregunta-voto"
        ref={titulo}
        tabIndex={-1}
        className="mt-8 text-center text-3xl font-black sm:text-4xl"
      >
        <span className="mb-2 block text-6xl" aria-hidden="true">
          {medalla.emoji}
        </span>
        {medalla.pregunta}
      </h2>
      <p className="mt-2 text-center text-xl text-tinta-suave">
        Toca una tapa para darle la medalla de {medalla.nombre}.
      </p>

      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
        {tapas.map((tapa) => {
          const indice = conMarcada.indexOf(tapa.id);
          return (
            <li key={tapa.id}>
              <TarjetaTapa
                tapa={tapa}
                medalla={indice >= 0 ? MEDALLAS[indice] : null}
                animarMedalla={tapa.id === marcada}
                desactivada={indice >= 0 || marcada !== null}
                onElegir={() => elegir(tapa.id)}
              />
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        className="boton boton-secundario mt-8 w-full"
        onClick={volver.accion}
        disabled={marcada !== null}
      >
        <ArrowLeft className="size-7 shrink-0" aria-hidden="true" />
        {volver.texto}
      </button>
    </section>
  );
}

function ProgresoMedallas({ cuantas, elegidas, porId, posicion }) {
  return (
    <ol
      aria-label="Tus medallas"
      className="grid gap-3"
      style={{ gridTemplateColumns: `repeat(${cuantas}, minmax(0, 1fr))` }}
    >
      {MEDALLAS.slice(0, cuantas).map((medalla, i) => {
        const tapa = porId.get(elegidas[i]);
        const ahora = i === posicion && !tapa;
        const estilo = tapa
          ? "border-aceituna bg-aceituna-claro"
          : ahora
            ? "border-tomate bg-papel shadow-[0_5px_0_var(--color-tomate)]"
            : "border-dashed border-borde bg-papel/60";

        return (
          <li
            key={medalla.nombre}
            className={`flex flex-col items-center gap-1 rounded-2xl border-3 p-2 text-center ${estilo}`}
          >
            <span className="text-4xl leading-none" aria-hidden="true">
              {medalla.emoji}
            </span>
            {tapa ? (
              <ImagenTapa tapa={tapa} className="size-12 rounded-lg" tamanoDibujo="text-3xl" />
            ) : (
              <span
                className="grid size-12 place-items-center text-3xl font-black text-tinta-suave"
                aria-hidden="true"
              >
                ?
              </span>
            )}
            <span className="text-base leading-tight font-bold" aria-hidden="true">
              {tapa ? `nº ${tapa.numero}` : medalla.puesto}
            </span>
            <span className="sr-only">
              Medalla de {medalla.nombre}: {tapa ? tapa.nombre : "sin elegir"}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function ListaVoto({ ranking, porId }) {
  return (
    <ol className="mt-6 space-y-3 text-left">
      {ranking.slice(0, MEDALLAS.length).map((id, i) => {
        const medalla = MEDALLAS[i];
        const tapa = porId.get(id);
        return (
          <li
            key={id}
            className="flex items-center gap-4 rounded-2xl border-3 bg-white py-3 pr-3 pl-4"
            style={{ borderColor: medalla.color }}
          >
            <div className="relative shrink-0">
              {tapa ? (
                <ImagenTapa tapa={tapa} className="size-16 rounded-xl" tamanoDibujo="text-4xl" />
              ) : (
                <div className="size-16 rounded-xl bg-borde" />
              )}
              <span className="absolute -top-3 -left-3 text-4xl leading-none" aria-hidden="true">
                {medalla.emoji}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-base font-bold text-tinta-suave">
                {medalla.puesto} puesto<span className="sr-only">, medalla de {medalla.nombre}</span>
              </p>
              <p className="text-xl leading-snug font-bold">
                {tapa ? `nº ${tapa.numero} · ${tapa.nombre}` : "Esta tapa se ha borrado"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function PasoRevisar({ nombre, elegidas, porId, onCambiar, onEnviado }) {
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const { seccion, titulo } = useMostrarPaso();

  async function enviar() {
    setEnviando(true);
    setError("");
    try {
      await guardarVoto(nombre, elegidas);
      onEnviado(elegidas);
    } catch (e) {
      console.error(e);
      setError("No se ha podido enviar el voto. Revisa la conexión y vuelve a intentarlo.");
      setEnviando(false);
    }
  }

  return (
    <section ref={seccion} aria-labelledby="titulo-revisar" className="tarjeta scroll-mt-4 p-5 sm:p-8">
      <h2
        id="titulo-revisar"
        ref={titulo}
        tabIndex={-1}
        className="text-center text-3xl font-black sm:text-4xl"
      >
        ¿Está bien así, {nombre}?
      </h2>

      <ListaVoto ranking={elegidas} porId={porId} />

      {error && (
        <p
          role="alert"
          className="mt-6 rounded-2xl border-3 border-tomate bg-tomate-claro p-4 text-xl font-bold text-tomate-oscuro"
        >
          <span aria-hidden="true">⚠️ </span>
          {error}
        </p>
      )}

      <div className="mt-8 grid gap-4">
        <button
          type="button"
          className="boton boton-exito w-full text-2xl"
          onClick={enviar}
          disabled={enviando}
        >
          <Check className="size-8 shrink-0" strokeWidth={3} aria-hidden="true" />
          {enviando ? "Enviando…" : "Sí, enviar"}
        </button>
        <button
          type="button"
          className="boton boton-secundario w-full"
          onClick={onCambiar}
          disabled={enviando}
        >
          <Pencil className="size-7 shrink-0" aria-hidden="true" />
          No, cambiarlo
        </button>
      </div>
    </section>
  );
}

function PasoHecho({ nombre, ranking, porId, onCambiar, onOtraPersona }) {
  const { seccion, titulo } = useMostrarPaso();

  return (
    <section
      ref={seccion}
      aria-labelledby="titulo-hecho"
      className="tarjeta aparecer scroll-mt-4 p-5 text-center sm:p-8"
    >
      <p className="text-7xl" aria-hidden="true">
        🎉
      </p>
      <h2 id="titulo-hecho" ref={titulo} tabIndex={-1} className="mt-2 text-3xl font-black sm:text-4xl">
        ¡Gracias, {nombre}!
      </h2>
      <p className="mt-2 text-2xl">
        Tu voto está guardado <span aria-hidden="true">✅</span>
      </p>

      <ListaVoto ranking={ranking} porId={porId} />

      <p className="mx-auto mt-6 max-w-md text-xl text-tinta-suave">
        Cuando todos hayan votado, aquí saldrá la tapa ganadora <span aria-hidden="true">🏆</span>
      </p>

      <div className="mt-8 grid gap-4">
        <button type="button" className="boton boton-secundario w-full" onClick={onOtraPersona}>
          <UserPlus className="size-7 shrink-0" aria-hidden="true" />
          Ahora vota otra persona
        </button>
        <button type="button" className="boton boton-secundario w-full" onClick={onCambiar}>
          <Pencil className="size-7 shrink-0" aria-hidden="true" />
          Cambiar mi voto
        </button>
      </div>
    </section>
  );
}
