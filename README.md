# Recibos de renta

Generador de recibos de pago de renta en PDF. Produce un archivo por inquilino con varios recibos mensuales listos para imprimir en tamaño carta.

## Características

- PDF en formato **Letter** (8.5 × 11 in) con **4 recibos por página** (rejilla 2×2)
- Monto en número y **letra** (español)
- Campos de arrendador, inquilino, dirección, departamento, habitación, concepto, periodo y forma de pago
- Espacio para firmas de arrendador e inquilino
- Un PDF por persona, nombrado automáticamente a partir de su nombre

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior (recomendado)

## Instalación

```bash
git clone <url-del-repositorio>
cd recibos-renta
npm install
```

## Configuración

Edita `config.js` antes de generar los recibos:

| Variable | Descripción |
|----------|-------------|
| `ARRENDADOR` | Nombre del arrendador |
| `DIRECCION` | Dirección del inmueble |
| `DEPARTAMENTO` | Número de departamento |
| `MONTO` | Monto mensual de la renta (número entero) |
| `FORMA_PAGO` | Forma de pago (p. ej. `"Efectivo"`, `"Transferencia"`) |
| `ANIO` | Año de los recibos |
| `MESES` | Array de meses a generar (1 = enero, 12 = diciembre) |
| `estudiantes` | Lista de inquilinos con `nombre`, `dia` (día del mes en la fecha) y `habitacion` |
| `OUTPUT_PREFIX` | Prefijo de los archivos PDF generados |

Ejemplo de inquilino en `estudiantes`:

```js
{ nombre: "Juan Pérez García", dia: 22, habitacion: 1 }
```

Cada inquilino recibe un recibo por cada mes indicado en `MESES`, con folios consecutivos (001, 002, …) y fecha `dia/mes/año`.

## Uso

```bash
npm run generate
```

Equivalente:

```bash
node generate.js
```

Los PDF se guardan en la carpeta `output/`, con nombres como:

```
output/recibos-renta-juan-perez-garcia.pdf
```

La consola muestra el progreso y la ruta de cada archivo generado.

## Estructura del proyecto

```
recibos-renta/
├── config.js         # Datos del arrendador, inquilinos y periodo
├── generate.js       # Generación del PDF con PDFKit
├── numeroALetra.js   # Conversión de montos a letra en español
├── output/           # PDFs generados (ignorado por git)
└── package.json
```

## Notas

- Los PDF generados y `node_modules/` están en `.gitignore`; solo se versionan los fuentes y la configuración.
- El diseño está pensado para impresión: recorta cada recibo de la hoja si lo necesitas por separado.
