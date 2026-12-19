import { useEffect, useMemo, useState } from "react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  writeBatch,
} from "firebase/firestore";
import { MEDALLAS } from "./ajustes";
import { db } from "./firebase";

/*
  Lo que se guarda del concurso:
  - config/gameState → { status, finalRanking }  la fase actual y la clasificación final
  - tapas/{id}       → { numero, nombre, cocinero, dibujo, foto }
  - votes/{votante}  → { nombre, ranking: [idOro, idPlata, idBronce] }
*/

// Las tres fases (en inglés porque así se guardaban ya en la base de datos).
export const FASES = { REGISTRO: "REGISTER", VOTACION: "VOTING", FINAL: "FINISHED" };

// Sin Firebase configurado, todo se guarda en este navegador ("modo prueba").
export const modoPrueba = !db;
const almacen = db ? almacenFirebase(db) : almacenLocal();

/** Escucha en directo la fase, las tapas y los votos. */
export function useConcurso() {
  const [estado, setEstado] = useState();
  const [tapas, setTapas] = useState();
  const [votos, setVotos] = useState();
  const [error, setError] = useState(null);

  useEffect(() => {
    const dejarDeEscuchar = [
      almacen.escuchar("estado", setEstado, setError),
      almacen.escuchar("tapas", setTapas, setError),
      almacen.escuchar("votos", setVotos, setError),
    ];
    return () => dejarDeEscuchar.forEach((dejar) => dejar());
  }, []);

  const tapasOrdenadas = useMemo(
    () => [...(tapas ?? [])].sort((a, b) => a.numero - b.numero),
    [tapas],
  );
  const fase = Object.values(FASES).includes(estado?.status) ? estado.status : FASES.REGISTRO;

  return {
    cargando: !error && (estado === undefined || tapas === undefined || votos === undefined),
    error,
    fase,
    ranking: estado?.finalRanking ?? [],
    tapas: tapasOrdenadas,
    votos: votos ?? [],
  };
}

/** Guarda una tapa nueva y devuelve el número que le ha tocado (nº 1, nº 2...). */
export function apuntarTapa({ nombre, cocinero, dibujo, foto }) {
  return almacen.apuntarTapa({ nombre, cocinero, dibujo, foto: foto ?? null });
}

export function borrarTapa(id) {
  return almacen.borrarTapa(id);
}

/** Cada nombre tiene un solo voto: si vuelve a votar, se cambia el que tenía. */
export function guardarVoto(nombre, ranking) {
  return almacen.guardarVoto(idVotante(nombre), { nombre: nombre.trim(), ranking });
}

export function cambiarFase(fase) {
  return almacen.guardarEstado({ status: fase });
}

/** Cuenta los votos, guarda la clasificación y enseña la ganadora a todos. */
export async function cerrarVotacion() {
  const [tapas, votos] = await Promise.all([almacen.leer("tapas"), almacen.leer("votos")]);
  const finalRanking = calcularClasificacion(tapas, votos);
  await almacen.guardarEstado({ status: FASES.FINAL, finalRanking });
  return finalRanking;
}

/** Borra tapas y votos para empezar el concurso del año que viene. */
export function empezarDeNuevo() {
  return almacen.reiniciar();
}

/** "Abuela Carmen" → "abuela-carmen": así cada persona tiene un único voto. */
export function idVotante(nombre) {
  const limpio = nombre
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return limpio || `votante-${encodeURIComponent(nombre.trim())}`;
}

/**
 * 🥇 = 3 puntos, 🥈 = 2 y 🥉 = 1 (ver MEDALLAS en ajustes.js).
 * Si dos tapas empatan a puntos, va delante la que tenga más oros, y después más platas.
 * Si aun así siguen empatadas, comparten puesto.
 */
export function calcularClasificacion(tapas, votos) {
  const filas = new Map(
    tapas.map((tapa) => [
      tapa.id,
      { id: tapa.id, numero: tapa.numero, puntos: 0, medallas: MEDALLAS.map(() => 0) },
    ]),
  );

  for (const voto of votos) {
    (voto.ranking ?? []).slice(0, MEDALLAS.length).forEach((id, i) => {
      const fila = filas.get(id);
      if (!fila) return; // la tapa se borró
      fila.puntos += MEDALLAS[i].puntos;
      fila.medallas[i] += 1;
    });
  }

  const ordenadas = [...filas.values()].sort((a, b) => comparar(a, b) || a.numero - b.numero);
  let puesto = 0;
  return ordenadas.map((fila, i) => {
    if (i === 0 || comparar(fila, ordenadas[i - 1]) !== 0) puesto = i + 1;
    return { ...fila, puesto };
  });
}

function comparar(a, b) {
  if (a.puntos !== b.puntos) return b.puntos - a.puntos;
  for (let i = 0; i < a.medallas.length; i++) {
    if (a.medallas[i] !== b.medallas[i]) return b.medallas[i] - a.medallas[i];
  }
  return 0;
}

// ---------------------------------------------------------------------------
// Guardado en Firebase (Firestore): todos los móviles ven lo mismo al momento.

function almacenFirebase(db) {
  const refs = {
    estado: doc(db, "config", "gameState"),
    contador: doc(db, "config", "contador"),
    tapas: collection(db, "tapas"),
    votos: collection(db, "votes"),
  };
  const aLista = (snap) => snap.docs.map((d) => ({ ...d.data(), id: d.id }));

  return {
    escuchar(que, alCambiar, alFallar) {
      if (que === "estado") {
        return onSnapshot(refs.estado, (snap) => alCambiar(snap.data() ?? {}), alFallar);
      }
      return onSnapshot(refs[que], (snap) => alCambiar(aLista(snap)), alFallar);
    },

    async leer(que) {
      return aLista(await getDocs(refs[que]));
    },

    apuntarTapa(tapa) {
      const nueva = doc(refs.tapas);
      // Una transacción reparte los números: dos tapas nunca tendrán el mismo.
      return runTransaction(db, async (tx) => {
        const contador = await tx.get(refs.contador);
        const numero = (contador.data()?.ultimo ?? 0) + 1;
        tx.set(refs.contador, { ultimo: numero });
        tx.set(nueva, { ...tapa, numero, creada: serverTimestamp() });
        return numero;
      });
    },

    borrarTapa: (id) => deleteDoc(doc(refs.tapas, id)),

    guardarVoto: (id, voto) => setDoc(doc(refs.votos, id), { ...voto, fecha: serverTimestamp() }),

    // setDoc con merge también funciona la primera vez, cuando el documento aún no existe.
    guardarEstado: (cambios) => setDoc(refs.estado, cambios, { merge: true }),

    async reiniciar() {
      const [tapas, votos] = await Promise.all([getDocs(refs.tapas), getDocs(refs.votos)]);
      const lote = writeBatch(db);
      [...tapas.docs, ...votos.docs].forEach((d) => lote.delete(d.ref));
      lote.set(refs.contador, { ultimo: 0 });
      lote.set(refs.estado, { status: FASES.REGISTRO, finalRanking: [] });
      await lote.commit();
    },
  };
}

// ---------------------------------------------------------------------------
// Modo prueba: lo mismo, pero guardado en este navegador (localStorage).

function almacenLocal() {
  const CLAVE = "concurso-tapas:modo-prueba";
  const vacio = () => ({
    estado: { status: FASES.REGISTRO, finalRanking: [] },
    tapas: [],
    votos: [],
    contador: 0,
  });

  const leerTodo = () => {
    try {
      return { ...vacio(), ...JSON.parse(localStorage.getItem(CLAVE) ?? "{}") };
    } catch {
      return vacio();
    }
  };

  const oyentes = new Set();
  const avisar = () => {
    const datos = leerTodo();
    oyentes.forEach((oyente) => oyente(datos));
  };

  const escribir = (cambiar) => {
    const datos = leerTodo();
    const resultado = cambiar(datos);
    localStorage.setItem(CLAVE, JSON.stringify(datos));
    setTimeout(avisar, 0);
    return resultado;
  };

  // Las otras pestañas de este navegador también se enteran de los cambios.
  window.addEventListener("storage", (evento) => {
    if (evento.key === CLAVE) avisar();
  });

  return {
    escuchar(que, alCambiar) {
      const oyente = (datos) => alCambiar(datos[que]);
      oyentes.add(oyente);
      oyente(leerTodo());
      return () => oyentes.delete(oyente);
    },

    async leer(que) {
      return leerTodo()[que];
    },

    async apuntarTapa(tapa) {
      return escribir((datos) => {
        datos.contador += 1;
        datos.tapas.push({ ...tapa, id: idAleatorio(), numero: datos.contador, creada: Date.now() });
        return datos.contador;
      });
    },

    async borrarTapa(id) {
      escribir((datos) => {
        datos.tapas = datos.tapas.filter((tapa) => tapa.id !== id);
      });
    },

    async guardarVoto(id, voto) {
      escribir((datos) => {
        datos.votos = [...datos.votos.filter((v) => v.id !== id), { ...voto, id, fecha: Date.now() }];
      });
    },

    async guardarEstado(cambios) {
      escribir((datos) => {
        datos.estado = { ...datos.estado, ...cambios };
      });
    },

    async reiniciar() {
      escribir((datos) => Object.assign(datos, vacio()));
    },
  };
}

function idAleatorio() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
