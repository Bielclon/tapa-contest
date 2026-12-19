import { RotateCw } from "lucide-react";
import { modoPrueba } from "../datos";

export function PantallaCarga() {
  return (
    <div className="grid min-h-dvh place-items-center p-6 text-center" role="status">
      <div>
        <p className="animate-bounce text-7xl" aria-hidden="true">
          🍢
        </p>
        <p className="mt-4 text-2xl font-bold">Cargando…</p>
      </div>
    </div>
  );
}

export function PantallaError() {
  return (
    <div className="grid min-h-dvh place-items-center p-6 text-center">
      <div className="tarjeta max-w-md p-8" role="alert">
        <p className="text-7xl" aria-hidden="true">
          😕
        </p>
        <h1 className="mt-4 text-3xl font-black">No se puede conectar</h1>
        <p className="mt-3 text-xl">Comprueba que tienes internet y vuelve a intentarlo.</p>
        <button
          type="button"
          className="boton boton-principal mt-6 w-full"
          onClick={() => window.location.reload()}
        >
          <RotateCw className="size-7 shrink-0" aria-hidden="true" />
          Volver a intentarlo
        </button>
      </div>
    </div>
  );
}

export function AvisoModoPrueba() {
  if (!modoPrueba) return null;
  return (
    <p className="sticky bottom-0 z-10 border-t-2 border-azafran bg-azafran-claro px-4 py-1.5 text-center text-base">
      <span aria-hidden="true">🧪 </span>
      <strong>Modo prueba:</strong> sin Firebase, solo se guarda en este navegador.
    </p>
  );
}
