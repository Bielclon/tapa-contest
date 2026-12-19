// Las fotos del móvil pueden pesar varios MB. Aquí se hacen pequeñas (unos 50-100 KB)
// para guardarlas junto a la tapa sin necesitar Firebase Storage.

export async function reducirFoto(archivo, ladoMaximo = 720, calidad = 0.72) {
  const url = URL.createObjectURL(archivo);
  try {
    const imagen = await cargarImagen(url);
    const escala = Math.min(1, ladoMaximo / Math.max(imagen.naturalWidth, imagen.naturalHeight));
    const lienzo = document.createElement("canvas");
    lienzo.width = Math.round(imagen.naturalWidth * escala);
    lienzo.height = Math.round(imagen.naturalHeight * escala);

    const pincel = lienzo.getContext("2d");
    pincel.fillStyle = "#ffffff"; // por si la imagen tiene partes transparentes
    pincel.fillRect(0, 0, lienzo.width, lienzo.height);
    pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);

    // Firestore admite hasta 1 MB por documento: nos quedamos muy por debajo.
    let resultado = lienzo.toDataURL("image/jpeg", calidad);
    for (let q = calidad - 0.15; resultado.length > 400_000 && q > 0.3; q -= 0.15) {
      resultado = lienzo.toDataURL("image/jpeg", q);
    }
    return resultado;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function cargarImagen(url) {
  return new Promise((resolver, fallar) => {
    const imagen = new Image();
    imagen.onload = () => resolver(imagen);
    imagen.onerror = () => fallar(new Error("No se ha podido leer la imagen"));
    imagen.src = url;
  });
}
