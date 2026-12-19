import { useEffect, useRef, useState } from "react";
import { Camera, Check, Plus, ThumbsUp, X } from "lucide-react";
import { DIBUJOS } from "./ajustes";
import TarjetaTapa from "./components/TarjetaTapa";
import { apuntarTapa } from "./datos";
import { reducirFoto } from "./fotos";

/** Fase 1: cada uno apunta su tapa y recibe un número para ponerlo junto al plato. */
export default function RegistroPlatos({ tapas }) {
  const [vista, setVista] = useState({ tipo: "lista" });
  const contenedor = useRef(null);

  // Al cambiar de pantalla, que lo nuevo quede arriba y a la vista.
  useEffect(() => {
    if (vista.tipo === "lista") window.scrollTo({ top: 0 });
    else contenedor.current?.scrollIntoView({ block: "start" });
  }, [vista.tipo]);

  if (vista.tipo === "formulario") {
    return (
      <div ref={contenedor} className="scroll-mt-4">
        <FormularioTapa
          onCancelar={() => setVista({ tipo: "lista" })}
          onApuntada={(tapa) => setVista({ tipo: "apuntada", tapa })}
        />
      </div>
    );
  }

  if (vista.tipo === "apuntada") {
    return (
      <div ref={contenedor} className="scroll-mt-4">
        <TapaApuntada
          tapa={vista.tapa}
          onVale={() => setVista({ tipo: "lista" })}
          onOtra={() => setVista({ tipo: "formulario" })}
        />
      </div>
    );
  }

  return (
    <section aria-labelledby="titulo-registro">
      <div className="tarjeta p-6 text-center sm:p-8">
        <p className="text-6xl" aria-hidden="true">
          🍽️
        </p>
        <h2 id="titulo-registro" className="mt-2 text-3xl font-black sm:text-4xl">
          ¿Has traído una tapa?
        </h2>
        <p className="mx-auto mt-3 max-w-md text-xl">
          Apúntala aquí y te daremos un número para ponerlo junto al plato.
        </p>
        <button
          type="button"
          className="boton boton-principal mt-6 w-full text-xl sm:text-2xl"
          onClick={() => setVista({ tipo: "formulario" })}
        >
          <Plus className="size-8 shrink-0" strokeWidth={3} aria-hidden="true" />
          Apuntar mi tapa
        </button>
      </div>

      <h2 className="mt-10 mb-4 flex items-center gap-3 text-3xl font-black">
        Tapas apuntadas
        <span className="rounded-full bg-tinta px-3 py-0.5 font-sans text-2xl text-white">
          {tapas.length}
        </span>
      </h2>

      {tapas.length === 0 ? (
        <p className="tarjeta p-6 text-center text-xl text-tinta-suave">
          Todavía no hay ninguna. ¡Apunta la primera! <span aria-hidden="true">🙌</span>
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {tapas.map((tapa) => (
            <li key={tapa.id}>
              <TarjetaTapa tapa={tapa} />
            </li>
          ))}
        </ul>
      )}

      <p className="mt-10 text-center text-xl text-tinta-suave">
        Cuando estén todas, se abrirá la votación <span aria-hidden="true">🗳️</span>
      </p>
    </section>
  );
}

function FormularioTapa({ onCancelar, onApuntada }) {
  const [nombre, setNombre] = useState("");
  const [cocinero, setCocinero] = useState("");
  const [dibujo, setDibujo] = useState(DIBUJOS[0]);
  const [foto, setFoto] = useState(null);
  const [preparandoFoto, setPreparandoFoto] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  async function elegirFoto(evento) {
    const archivo = evento.target.files?.[0];
    evento.target.value = "";
    if (!archivo) return;
    setPreparandoFoto(true);
    setError("");
    try {
      setFoto(await reducirFoto(archivo));
    } catch {
      setError("No se ha podido usar esa foto. Prueba con otra.");
    } finally {
      setPreparandoFoto(false);
    }
  }

  async function guardar(evento) {
    evento.preventDefault();
    if (!nombre.trim()) {
      setError("Falta el nombre de la tapa.");
      document.getElementById("nombre-tapa")?.focus();
      return;
    }
    if (!cocinero.trim()) {
      setError("Falta quién la ha cocinado.");
      document.getElementById("cocinero")?.focus();
      return;
    }

    setError("");
    setGuardando(true);
    try {
      const tapa = { nombre: nombre.trim(), cocinero: cocinero.trim(), dibujo, foto };
      const numero = await apuntarTapa(tapa);
      onApuntada({ ...tapa, numero });
    } catch (e) {
      console.error(e);
      setError("No se ha podido guardar. Revisa la conexión y vuelve a intentarlo.");
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} noValidate className="tarjeta space-y-9 p-5 sm:p-8">
      <h2 className="text-center text-3xl font-black sm:text-4xl">Apuntar una tapa</h2>

      <div>
        <label htmlFor="nombre-tapa" className="block text-2xl font-bold">
          1. ¿Cómo se llama la tapa?
        </label>
        <p className="mb-2 text-lg text-tinta-suave">Por ejemplo: croquetas de jamón.</p>
        <input
          id="nombre-tapa"
          className="campo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              document.getElementById("cocinero")?.focus();
            }
          }}
          placeholder="Escribe aquí"
          maxLength={60}
          autoComplete="off"
          enterKeyHint="next"
          aria-invalid={error.startsWith("Falta el nombre")}
        />
      </div>

      <div>
        <label htmlFor="cocinero" className="block text-2xl font-bold">
          2. ¿Quién la ha cocinado?
        </label>
        <p className="mb-2 text-lg text-tinta-suave">
          <span aria-hidden="true">🤫 </span>Es secreto: solo se verá al final.
        </p>
        <input
          id="cocinero"
          className="campo"
          value={cocinero}
          onChange={(e) => setCocinero(e.target.value)}
          placeholder="Escribe aquí"
          maxLength={40}
          autoComplete="off"
          enterKeyHint="done"
          aria-invalid={error.startsWith("Falta quién")}
        />
      </div>

      <fieldset>
        <legend className="text-2xl font-bold">3. Ponle un dibujo o una foto</legend>
        <p className="mb-3 text-lg text-tinta-suave">Así todo el mundo la reconocerá mejor.</p>

        {foto ? (
          <div className="relative">
            <img
              src={foto}
              alt="Foto de tu tapa"
              className="mx-auto max-h-72 w-full rounded-2xl border-3 border-borde object-cover"
            />
            <button
              type="button"
              className="boton boton-secundario mt-3 w-full"
              onClick={() => setFoto(null)}
            >
              <X className="size-7 shrink-0" aria-hidden="true" />
              Quitar la foto
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-5 gap-2" role="group" aria-label="Dibujos">
            {DIBUJOS.map((opcion) => {
              const elegido = dibujo === opcion;
              return (
                <button
                  key={opcion}
                  type="button"
                  aria-pressed={elegido}
                  onClick={() => setDibujo(opcion)}
                  className={`relative grid aspect-square place-items-center rounded-2xl border-3 text-4xl transition-transform ${
                    elegido ? "scale-105 border-tomate bg-azafran-claro" : "border-borde bg-white"
                  }`}
                >
                  {opcion}
                  {elegido && (
                    <Check
                      className="absolute -top-2 -right-2 size-7 rounded-full bg-tomate p-1 text-white"
                      strokeWidth={4}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}

        <label className="boton boton-secundario mt-4 w-full">
          <Camera className="size-7 shrink-0" aria-hidden="true" />
          {preparandoFoto ? "Preparando la foto…" : foto ? "Cambiar la foto" : "Hacer o elegir una foto"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={elegirFoto}
            disabled={preparandoFoto}
          />
        </label>
      </fieldset>

      <div>
        <p className="mb-3 text-2xl font-bold">Así se verá:</p>
        <div className="mx-auto max-w-60">
          <TarjetaTapa tapa={{ nombre: nombre.trim() || "Tu tapa", dibujo, foto }} />
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-2xl border-3 border-tomate bg-tomate-claro p-4 text-xl font-bold text-tomate-oscuro"
        >
          <span aria-hidden="true">⚠️ </span>
          {error}
        </p>
      )}

      <div className="grid gap-4">
        <button
          type="submit"
          className="boton boton-exito w-full text-xl sm:text-2xl"
          disabled={guardando || preparandoFoto}
        >
          <Check className="size-8 shrink-0" strokeWidth={3} aria-hidden="true" />
          {guardando ? "Guardando…" : "Guardar mi tapa"}
        </button>
        <button type="button" className="boton boton-secundario w-full" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

function TapaApuntada({ tapa, onVale, onOtra }) {
  return (
    <section className="tarjeta aparecer p-6 text-center sm:p-8" aria-labelledby="titulo-apuntada">
      <p className="text-6xl" aria-hidden="true">
        🎉
      </p>
      <h2 id="titulo-apuntada" className="mt-2 text-3xl font-black sm:text-4xl">
        ¡Tapa apuntada!
      </h2>
      <p className="mt-4 text-2xl">«{tapa.nombre}» es la</p>
      <p className="font-titulo text-[6.5rem] leading-none font-black text-tomate">nº {tapa.numero}</p>
      <p className="mx-auto mt-4 max-w-md text-xl">
        <span aria-hidden="true">✍️ </span>Escribe este número en un papelito y ponlo junto a tu
        plato.
      </p>
      <div className="mt-8 grid gap-4">
        <button type="button" className="boton boton-principal w-full text-2xl" onClick={onVale}>
          <ThumbsUp className="size-8 shrink-0" aria-hidden="true" />
          Vale
        </button>
        <button type="button" className="boton boton-secundario w-full" onClick={onOtra}>
          <Plus className="size-7 shrink-0" strokeWidth={3} aria-hidden="true" />
          Apuntar otra tapa
        </button>
      </div>
    </section>
  );
}
