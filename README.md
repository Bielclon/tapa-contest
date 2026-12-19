# 🍢 Concurso de Tapas

La web de nuestro concurso familiar de tapas. Está pensada para que la pueda usar **cualquiera
de la familia, también los mayores**: letra y botones grandes, una sola pregunta en cada
pantalla, mucho contraste y nada de contraseñas.

## Cómo funciona

El concurso tiene tres fases. La pantalla de todos los móviles cambia sola cuando el
organizador pasa de una a otra:

1. **📝 Apuntar tapas.** Cada uno apunta su tapa: cómo se llama, quién la ha cocinado (eso es
   secreto hasta el final) y un dibujo o una foto. La web le da un **número**, que se escribe en
   un papelito junto al plato.
2. **🗳️ Votar.** Cada persona escribe su nombre y elige su 🥇 oro, 🥈 plata y 🥉 bronce
   tocando las tapas. Se puede votar desde varios móviles a la vez o ir pasándose uno; quien se
   equivoque puede cambiar su voto mientras la votación siga abierta.
3. **🏆 Ganadora.** Se cuentan los votos y sale el podio (bronce, plata... ¡y oro con confeti!).
   Por fin se descubre quién ha cocinado cada tapa.

**Puntos:** 🥇 = 3, 🥈 = 2 y 🥉 = 1. Si dos tapas empatan a puntos, va delante la que tenga
más oros (y después, más platas). Si aun así siguen empatadas, comparten puesto.

## Panel del organizador

Está en **`/#/admin`** (por ejemplo `https://tu-web.com/#/admin`). Desde ahí puedes:

- Pasar de una fase a otra.
- Enseñar un **código QR** para que la familia entre con la cámara del móvil, o compartir el
  enlace por WhatsApp.
- Ver quién ha votado ya y borrar tapas apuntadas por error.
- El año que viene: **«Borrar todo y empezar de cero»**.

## Probarla en el ordenador

```bash
npm install
npm run dev
```

Abre <http://localhost:5173>. Mientras no conectes Firebase, la web funciona en **modo
prueba**: todo se guarda solo en ese navegador (abre `/#/admin` en otra pestaña para probar el
concurso entero).

## Conectarla a Firebase (para usarla de verdad con varios móviles)

1. Entra en la [consola de Firebase](https://console.firebase.google.com) y crea un proyecto
   (es gratis; Google Analytics no hace falta).
2. **Firestore Database → Crear base de datos.** Elige una ubicación en Europa.
3. En la pestaña **Reglas**, pega el contenido de [`firestore.rules`](firestore.rules) y pulsa
   **Publicar**.
4. **⚙️ Configuración del proyecto → Tus apps → Web (`</>`)**: registra una app y copia los datos
   de `firebaseConfig`.
5. Copia [`.env.example`](.env.example) como `.env.local` y rellena cada línea con esos datos.
6. Vuelve a lanzar `npm run dev`: el aviso de «Modo prueba» desaparece.

Las fotos se guardan pequeñitas dentro de la propia base de datos, así que no hace falta
Firebase Storage ni el plan de pago.

## Publicarla

```bash
npm run build
```

Sube la carpeta `dist` a cualquier hosting estático (Vercel, Netlify, Firebase Hosting...). En
Vercel o Netlify añade también las variables `VITE_FIREBASE_...` en la configuración del proyecto
y vuelve a desplegar. Como las rutas van con `#`, no hay que configurar nada más.

## Personalizarla

En [`src/ajustes.js`](src/ajustes.js) se cambian el título, los puntos de cada medalla y los
dibujos que se pueden elegir.

## Tecnología

React 19 · Vite · Tailwind CSS 4 · Firebase Firestore. Letras: *Fraunces* para los títulos y
*Atkinson Hyperlegible Next* para el texto, una letra diseñada para leerse bien con poca vista.
