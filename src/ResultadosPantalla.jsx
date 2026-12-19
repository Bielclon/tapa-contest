import { useEffect } from "react";
import confetti from "canvas-confetti";
import { MEDALLAS } from "./ajustes";
import { ImagenTapa } from "./components/TarjetaTapa";

/** Fase 3: el podio (primero el bronce, luego la plata... ¡y el oro con confeti!). */
export default function ResultadosPantalla({ ranking, tapas }) {
  const porId = new Map(tapas.map((tapa) => [tapa.id, tapa]));
  const filas = ranking
    .map((fila, i) => ({ ...fila, puesto: fila.puesto ?? i + 1, tapa: porId.get(fila.id) }))
    .filter((fila) => fila.tapa);
  const hayResultados = filas.length > 0;

  useEffect(() => {
    if (hayResultados) return lanzarConfeti();
  }, [hayResultados]);

  if (!hayResultados) {
    return (
      <section className="tarjeta p-8 text-center">
        <p className="text-6xl" aria-hidden="true">
          ⏳
        </p>
        <h2 className="mt-2 text-3xl font-black">Contando los votos…</h2>
        <p className="mt-3 text-xl">En un momento saldrá aquí la tapa ganadora.</p>
      </section>
    );
  }

  const empateArriba = filas.filter((fila) => fila.puesto === 1).length > 1;

  return (
    <section aria-labelledby="titulo-resultados">
      <h2 id="titulo-resultados" className="text-center text-4xl font-black sm:text-5xl">
        {empateArriba ? "¡Empate en el primer puesto!" : "¡Tenemos tapa ganadora!"}
      </h2>

      <ol className="mt-12 grid grid-cols-2 items-end gap-x-3 gap-y-10 sm:grid-cols-3 sm:gap-x-4">
        {filas.slice(0, 3).map((fila, indice) => (
          <PuestoPodio key={fila.id} fila={fila} indice={indice} />
        ))}
      </ol>

      <h3 className="mt-14 mb-4 text-3xl font-black">Clasificación completa</h3>
      <ol className="space-y-3">
        {filas.map((fila) => {
          const medalla = MEDALLAS[fila.puesto - 1];
          return (
            <li key={fila.id} className="tarjeta flex items-center gap-4 py-3 pr-3 pl-4">
              <div className="relative shrink-0">
                <ImagenTapa tapa={fila.tapa} className="size-16 rounded-xl" tamanoDibujo="text-4xl" />
                <span
                  className={`absolute -top-3 -left-3 grid min-w-9 place-items-center leading-none ${
                    medalla ? "text-4xl" : "h-9 rounded-full bg-tinta px-1.5 font-titulo text-xl font-black text-white"
                  }`}
                  aria-hidden="true"
                >
                  {medalla ? medalla.emoji : `${fila.puesto}º`}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xl leading-snug font-bold">
                  <span className="sr-only">Puesto {fila.puesto}: </span>
                  {fila.tapa.nombre}
                </p>
                <p className="text-lg text-tinta-suave">de {fila.tapa.cocinero}</p>
              </div>
              <p className="shrink-0 text-center">
                <span className="block font-titulo text-3xl leading-none font-black">{fila.puntos}</span>
                <span className="text-base text-tinta-suave">{fila.puntos === 1 ? "punto" : "puntos"}</span>
              </p>
            </li>
          );
        })}
      </ol>

      <p className="mt-12 text-center text-2xl font-bold">
        ¡Gracias a todo el mundo por cocinar y votar! <span aria-hidden="true">🥂</span>
        <br />
        ¡Hasta el año que viene!
      </p>
    </section>
  );
}

// El bronce aparece primero, después la plata y por último el oro.
const RETRASOS = ["1.7s", "1s", "0.3s"];
const ORDEN = ["col-span-2 sm:order-2 sm:col-span-1", "sm:order-1", "sm:order-3"];
const ALTURA_PEANA = ["h-16 sm:h-40", "h-14 sm:h-28", "h-14 sm:h-20"];

function PuestoPodio({ fila, indice }) {
  const medalla = MEDALLAS[fila.puesto - 1];
  const ganadora = fila.puesto === 1;

  return (
    <li className={`aparecer flex flex-col ${ORDEN[indice]}`} style={{ animationDelay: RETRASOS[indice] }}>
      <article className={`tarjeta relative ${ganadora ? "border-4 border-oro" : ""}`}>
        {ganadora && (
          <span
            className="balanceo absolute -top-9 left-1/2 z-10 -ml-7 block w-14 text-center text-5xl"
            aria-hidden="true"
          >
            👑
          </span>
        )}
        <ImagenTapa
          tapa={fila.tapa}
          className={`rounded-t-[1.35rem] ${ganadora ? "aspect-16/9 sm:aspect-4/3" : "aspect-4/3"}`}
          tamanoDibujo={ganadora ? "text-8xl" : "text-6xl"}
        />
        <div className="p-3 text-center">
          <p className={`font-titulo leading-tight font-black ${ganadora ? "text-3xl" : "text-xl"}`}>
            {fila.tapa.nombre}
          </p>
          <p className="mt-1 text-lg text-tinta-suave">
            de <strong className="text-tinta">{fila.tapa.cocinero}</strong>
          </p>
          <p className="mt-1 text-xl font-bold">
            {fila.puntos} {fila.puntos === 1 ? "punto" : "puntos"}
          </p>
        </div>
      </article>
      <div
        className={`mt-2 flex items-center justify-center gap-2 rounded-t-2xl ${ALTURA_PEANA[indice]}`}
        style={{ backgroundColor: medalla?.color ?? "var(--color-borde)" }}
      >
        <span className="text-4xl" aria-hidden="true">
          {medalla?.emoji}
        </span>
        <span className="font-titulo text-3xl font-black">{fila.puesto}º</span>
      </div>
    </li>
  );
}

function lanzarConfeti() {
  const colores = ["#b3261e", "#e8a317", "#4a6b1c", "#e0a91b", "#fffdf8"];
  const disparar = (x, angulo) =>
    confetti({
      particleCount: 110,
      angle: angulo,
      spread: 70,
      startVelocity: 55,
      origin: { x, y: 0.75 },
      colors: colores,
      disableForReducedMotion: true,
    });

  const temporizadores = [
    setTimeout(() => {
      disparar(0.1, 60);
      disparar(0.9, 120);
    }, 1900),
    setTimeout(() => disparar(0.5, 90), 2400),
  ];

  return () => {
    temporizadores.forEach(clearTimeout);
    confetti.reset();
  };
}
