import { EDICION, TITULO } from "../ajustes";
import { AvisoModoPrueba } from "./Estados";
import PasosConcurso from "./PasosConcurso";

/** Cabecera con el mantel, el título y las fases; el contenido va debajo. */
export default function Marco({ fase, subtitulo, children }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="text-center">
        <div className="mantel h-8 border-b-4 border-tomate/30" aria-hidden="true" />
        <div className="mx-auto max-w-3xl px-5 pt-7">
          <p className="text-base font-bold tracking-[0.25em] text-tinta-suave uppercase">{EDICION}</p>
          <h1 className="mt-1 text-[2.75rem] leading-none font-black text-tomate sm:text-7xl">
            {TITULO}
          </h1>
          <p className="mt-3 flex justify-center gap-3 text-3xl" aria-hidden="true">
            <span>🥘</span>
            <span>🍤</span>
            <span>🧀</span>
            <span>🍢</span>
          </p>
          {subtitulo && (
            <p className="mt-3 inline-block rounded-full bg-tinta px-4 py-1 text-lg font-bold text-white">
              {subtitulo}
            </p>
          )}
        </div>
        <PasosConcurso fase={fase} />
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16">{children}</main>

      <AvisoModoPrueba />
    </div>
  );
}
