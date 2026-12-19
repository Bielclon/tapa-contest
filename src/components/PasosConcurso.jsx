import { FASES } from "../datos";

const PASOS = [
  { fase: FASES.REGISTRO, icono: "📝", texto: "Apuntar" },
  { fase: FASES.VOTACION, icono: "🗳️", texto: "Votar" },
  { fase: FASES.FINAL, icono: "🏆", texto: "Ganadora" },
];

/** Las tres fases del concurso, con la de ahora bien destacada. */
export default function PasosConcurso({ fase }) {
  const actual = PASOS.findIndex((paso) => paso.fase === fase);

  return (
    <nav aria-label="Fases del concurso" className="mx-auto max-w-3xl px-4 pt-5 pb-8">
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {PASOS.map((paso, i) => {
          const hecho = i < actual;
          const ahora = i === actual;
          const estilo = ahora
            ? "border-tomate bg-tomate text-white shadow-[0_5px_0_var(--color-tomate-oscuro)]"
            : hecho
              ? "border-aceituna/40 bg-aceituna-claro text-aceituna-oscuro"
              : "border-borde bg-papel text-tinta-suave";

          return (
            <li
              key={paso.fase}
              aria-current={ahora ? "step" : undefined}
              className={`flex flex-col items-center gap-1 rounded-2xl border-3 px-1 py-3 text-center ${estilo}`}
            >
              <span className="text-3xl leading-none" aria-hidden="true">
                {hecho ? "✅" : paso.icono}
              </span>
              <span className="text-lg leading-tight font-bold">
                <span className="sr-only">Paso {i + 1}: </span>
                {paso.texto}
                {hecho && <span className="sr-only"> (terminado)</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
