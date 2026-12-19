import { HashRouter, Route, Routes } from "react-router-dom";
import AdminPanel from "./AdminPanel";
import RegistroPlatos from "./RegistroPlatos";
import ResultadosPantalla from "./ResultadosPantalla";
import VotacionPantalla from "./VotacionPantalla";
import { PantallaCarga, PantallaError } from "./components/Estados";
import Marco from "./components/Marco";
import { FASES, useConcurso } from "./datos";

// Lo que ve la familia: la pantalla cambia sola según la fase del concurso.
function VistaFamilia() {
  const { cargando, error, fase, tapas, votos, ranking } = useConcurso();

  if (error) return <PantallaError />;
  if (cargando) return <PantallaCarga />;

  return (
    <Marco fase={fase}>
      {fase === FASES.REGISTRO && <RegistroPlatos tapas={tapas} />}
      {fase === FASES.VOTACION && <VotacionPantalla tapas={tapas} votos={votos} />}
      {fase === FASES.FINAL && <ResultadosPantalla ranking={ranking} tapas={tapas} />}
    </Marco>
  );
}

// Las rutas van con "#" para que funcionen en cualquier hosting sin configurar nada.
export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Para la familia: midominio.com */}
        <Route path="/" element={<VistaFamilia />} />

        {/* Para el organizador: midominio.com/#/admin */}
        <Route path="/admin" element={<AdminPanel />} />

        <Route path="*" element={<VistaFamilia />} />
      </Routes>
    </HashRouter>
  );
}
