const UNIDADES = [
  "",
  "UN",
  "DOS",
  "TRES",
  "CUATRO",
  "CINCO",
  "SEIS",
  "SIETE",
  "OCHO",
  "NUEVE",
  "DIEZ",
  "ONCE",
  "DOCE",
  "TRECE",
  "CATORCE",
  "QUINCE",
  "DIECISEIS",
  "DIECISIETE",
  "DIECIOCHO",
  "DIECINUEVE",
];

const DECENAS = [
  "",
  "",
  "VEINTE",
  "TREINTA",
  "CUARENTA",
  "CINCUENTA",
  "SESENTA",
  "SETENTA",
  "OCHENTA",
  "NOVENTA",
];

const CENTENAS = [
  "",
  "CIENTO",
  "DOSCIENTOS",
  "TRESCIENTOS",
  "CUATROCIENTOS",
  "QUINIENTOS",
  "SEISCIENTOS",
  "SETECIENTOS",
  "OCHOCIENTOS",
  "NOVECIENTOS",
];

function convertirGrupo(numero) {
  if (numero === 0) return "";
  if (numero === 100) return "CIEN";

  const centenas = Math.floor(numero / 100);
  const resto = numero % 100;
  let resultado = CENTENAS[centenas];

  if (resto > 0) {
    if (resultado) resultado += " ";
    if (resto < 20) {
      resultado += UNIDADES[resto];
    } else if (resto < 30) {
      resultado += resto === 20 ? "VEINTE" : `VEINTI${UNIDADES[resto - 20]}`;
    } else {
      const decena = Math.floor(resto / 10);
      const unidad = resto % 10;
      resultado += DECENAS[decena];
      if (unidad > 0) resultado += ` Y ${UNIDADES[unidad]}`;
    }
  }

  return resultado;
}

function numeroALetra(numero) {
  const entero = Math.floor(numero);
  if (entero === 0) return "CERO PESOS 00/100 M.N.";
  if (entero > 999999) {
    throw new Error("Monto fuera de rango soportado (máximo 999,999)");
  }

  const miles = Math.floor(entero / 1000);
  const unidades = entero % 1000;
  const partes = [];

  if (miles > 0) {
    if (miles === 1) {
      partes.push("MIL");
    } else {
      partes.push(`${convertirGrupo(miles)} MIL`);
    }
  }

  if (unidades > 0) {
    partes.push(convertirGrupo(unidades));
  }

  const texto = partes.join(" ").replace(/\s+/g, " ").trim();
  const etiqueta = entero === 1 ? "PESO" : "PESOS";
  return `${texto} ${etiqueta} 00/100 M.N.`;
}

function formatearMonto(numero) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(numero);
}

module.exports = { numeroALetra, formatearMonto };
