const ARRENDADOR = "Miguel Angel Martinez Pineda";
const DIRECCION =
  "Prolongacion de parral #25, Colonia Barrio de San Juan, Puebla, Puebla.";
const DEPARTAMENTO = 1;
const MONTO = 5000;
const FORMA_PAGO = "Efectivo";
const ANIO = 2026;
const MESES = [1, 2, 3, 4, 5];

const NOMBRES_MESES = {
  1: "enero",
  2: "febrero",
  3: "marzo",
  4: "abril",
  5: "mayo",
  6: "junio",
  7: "julio",
  8: "agosto",
  9: "septiembre",
  10: "octubre",
  11: "noviembre",
  12: "diciembre",
};

const estudiantes = [
  { nombre: "Luis David Medma Canlla", dia: 22, habitacion: 1 },
  { nombre: "Luis Fernando Yañez Mamani", dia: 22, habitacion: 2 },
  { nombre: "Doni Beth Leon Orue", dia: 22, habitacion: 3 },
  { nombre: "Bill Jack Uscamayta Tunque", dia: 22, habitacion: 4 },
];

const OUTPUT_PREFIX = "recibos-renta";

module.exports = {
  ARRENDADOR,
  DIRECCION,
  DEPARTAMENTO,
  MONTO,
  FORMA_PAGO,
  ANIO,
  MESES,
  NOMBRES_MESES,
  estudiantes,
  OUTPUT_PREFIX,
};
