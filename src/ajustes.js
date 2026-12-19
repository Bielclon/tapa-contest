// Ajustes del concurso: aquí se cambian el título, los puntos y los dibujos.

export const TITULO = "Concurso de Tapas";
export const EDICION = `Edición ${new Date().getFullYear()}`;

// Cada persona da una medalla de oro, una de plata y una de bronce.
export const MEDALLAS = [
  {
    emoji: "🥇",
    nombre: "oro",
    puesto: "1º",
    puntos: 3,
    color: "var(--color-oro)",
    pregunta: "¿Cuál es tu tapa favorita?",
  },
  {
    emoji: "🥈",
    nombre: "plata",
    puesto: "2º",
    puntos: 2,
    color: "var(--color-plata)",
    pregunta: "¿Y la segunda que más te ha gustado?",
  },
  {
    emoji: "🥉",
    nombre: "bronce",
    puesto: "3º",
    puntos: 1,
    color: "var(--color-bronce)",
    pregunta: "¿Y la tercera?",
  },
];

// Dibujos para las tapas sin foto (todos se ven bien también en móviles antiguos).
export const DIBUJOS = [
  "🥘", "🍤", "🦑", "🐙", "🐟", "🧀", "🥚", "🥔", "🍄", "🍆",
  "🌶️", "🍅", "🍖", "🥓", "🍗", "🍢", "🥪", "🥟", "🥗", "🍮",
];

// Colores de fondo suaves para las tarjetas de las tapas.
export const FONDOS_TARJETA = ["#fdf0cf", "#fde4df", "#e6efd3", "#dcebf1", "#f3e3ef", "#ffe6c9"];
