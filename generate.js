const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");
const {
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
} = require("./config");
const { numeroALetra, formatearMonto } = require("./numeroALetra");

// Tamaño carta (Letter): 8.5 × 11 pulgadas
const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 14;
const GAP = 6;
const COLS = 2;
const ROWS = 2;
const RECEIPTS_PER_PAGE = COLS * ROWS;

const RECEIPT_WIDTH = (PAGE_WIDTH - MARGIN * 2 - GAP) / COLS;
const RECEIPT_HEIGHT = (PAGE_HEIGHT - MARGIN * 2 - GAP) / ROWS;

const COLORS = {
  primary: "#1e3a5f",
  primaryLight: "#e8eef4",
  accent: "#2d6a4f",
  amountBg: "#f0f7f4",
  border: "#c5cdd8",
  text: "#1a1a2e",
  textMuted: "#5a6270",
  white: "#ffffff",
  divider: "#dde3ea",
};

const FONTS = {
  title: 10,
  folio: 8,
  dateLabel: 8,
  dateValue: 9.5,
  section: 7.5,
  fieldLabel: 7,
  fieldValue: 8.5,
  address: 8,
  amountLabel: 7.5,
  amountValue: 11.5,
  amountLetter: 7.5,
  signature: 7,
};

const SPACING = {
  lineGap: 3,
  labelValue: 3,
  fieldBottom: 7,
  sectionTitle: 4,
  block: 8,
};

function formatearFecha(dia, mes, anio) {
  const dd = String(dia).padStart(2, "0");
  const mm = String(mes).padStart(2, "0");
  return `${dd}/${mm}/${anio}`;
}

function formatearFolio(numero) {
  return String(numero).padStart(3, "0");
}

function slugify(text, fallback) {
  const slug = text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  return slug || fallback;
}

function nombreArchivo(estudiante) {
  const slug = slugify(estudiante.nombre, `habitacion-${estudiante.habitacion}`);
  return `${OUTPUT_PREFIX}-${slug}.pdf`;
}

function construirRecibosEstudiante(estudiante) {
  return MESES.map((mes, index) => ({
    folio: formatearFolio(index + 1),
    fecha: formatearFecha(estudiante.dia, mes, ANIO),
    arrendador: ARRENDADOR,
    inquilino: estudiante.nombre,
    direccion: DIRECCION,
    departamento: DEPARTAMENTO,
    habitacion: estudiante.habitacion,
    concepto: "Pago de renta mensual",
    periodo: `Renta correspondiente a ${NOMBRES_MESES[mes]} de ${ANIO}`,
    montoNumero: formatearMonto(MONTO),
    montoLetra: numeroALetra(MONTO),
    formaPago: FORMA_PAGO,
  }));
}

function receiptOrigin(col, row) {
  const x = MARGIN + col * (RECEIPT_WIDTH + GAP);
  const y = MARGIN + row * (RECEIPT_HEIGHT + GAP);
  return { x, y };
}

function drawRoundedRect(doc, x, y, w, h, r, options = {}) {
  const { fill, stroke, lineWidth = 0.75 } = options;

  doc.roundedRect(x, y, w, h, r);
  if (fill) {
    doc.fillColor(fill).fill();
  }
  if (stroke) {
    doc
      .roundedRect(x, y, w, h, r)
      .lineWidth(lineWidth)
      .strokeColor(stroke)
      .stroke();
  }
}

function drawField(doc, x, y, width, label, value, options = {}) {
  const {
    labelSize = FONTS.fieldLabel,
    valueSize = FONTS.fieldValue,
    valueBold = false,
  } = options;

  doc
    .font("Helvetica")
    .fontSize(labelSize)
    .fillColor(COLORS.textMuted)
    .text(label, x, y, { width, lineGap: SPACING.lineGap });

  const valueY = y + labelSize + SPACING.labelValue;
  doc
    .font(valueBold ? "Helvetica-Bold" : "Helvetica")
    .fontSize(valueSize)
    .fillColor(COLORS.text)
    .text(value || "—", x, valueY, { width, lineGap: SPACING.lineGap });

  return doc.y + SPACING.fieldBottom;
}

function dibujarRecibo(doc, recibo, col, row) {
  const { x, y } = receiptOrigin(col, row);
  const pad = 10;
  const innerX = x + pad;
  const innerW = RECEIPT_WIDTH - pad * 2;
  const headerH = 32;

  // Contenedor principal
  drawRoundedRect(doc, x, y, RECEIPT_WIDTH, RECEIPT_HEIGHT, 4, {
    stroke: COLORS.border,
    lineWidth: 0.75,
  });

  // Encabezado
  doc
    .roundedRect(x, y, RECEIPT_WIDTH, headerH, 4)
    .fillColor(COLORS.primary)
    .fill();

  doc.rect(x, y + headerH - 4, RECEIPT_WIDTH, 4).fillColor(COLORS.primary).fill();

  doc
    .font("Helvetica-Bold")
    .fontSize(FONTS.title)
    .fillColor(COLORS.white)
    .text("RECIBO DE PAGO DE RENTA", innerX, y + 9, { width: innerW - 54 });

  // Badge de folio
  const badgeW = 50;
  const badgeH = 16;
  const badgeX = x + RECEIPT_WIDTH - pad - badgeW;
  const badgeY = y + 8;

  doc
    .roundedRect(badgeX, badgeY, badgeW, badgeH, 3)
    .fillColor(COLORS.white)
    .fill();

  doc
    .font("Helvetica-Bold")
    .fontSize(FONTS.folio)
    .fillColor(COLORS.primary)
    .text(`No. ${recibo.folio}`, badgeX, badgeY + 4, {
      width: badgeW,
      align: "center",
    });

  let currentY = y + headerH + SPACING.block;

  // Fecha
  doc
    .font("Helvetica")
    .fontSize(FONTS.dateLabel)
    .fillColor(COLORS.textMuted)
    .text("Fecha de pago", innerX, currentY, { width: innerW, lineGap: SPACING.lineGap });

  doc
    .font("Helvetica-Bold")
    .fontSize(FONTS.dateValue)
    .fillColor(COLORS.text)
    .text(recibo.fecha, innerX, currentY + 12, { width: innerW, lineGap: SPACING.lineGap });

  currentY += 30;

  // Sección: partes
  const halfW = (innerW - 6) / 2;

  doc
    .font("Helvetica-Bold")
    .fontSize(FONTS.section)
    .fillColor(COLORS.primary)
    .text("PARTES", innerX, currentY, { width: innerW });

  currentY += 12 + SPACING.sectionTitle;

  const partesY = currentY;
  currentY = drawField(doc, innerX, partesY, halfW, "ARRENDADOR", recibo.arrendador);
  const inquilinoEndY = drawField(
    doc,
    innerX + halfW + 6,
    partesY,
    halfW,
    "INQUILINO",
    recibo.inquilino
  );
  currentY = Math.max(currentY, inquilinoEndY) + SPACING.sectionTitle;

  // Divisor
  doc
    .moveTo(innerX, currentY)
    .lineTo(innerX + innerW, currentY)
    .strokeColor(COLORS.divider)
    .lineWidth(0.5)
    .stroke();
  currentY += SPACING.block;

  // Sección: inmueble
  const inmuebleY = currentY;
  const boxPad = 6;
  const textX = innerX + boxPad;
  const textW = innerW - boxPad * 2;
  const deptoText = `Depto. ${recibo.departamento}  ·  Hab. ${recibo.habitacion}`;

  doc.font("Helvetica-Bold").fontSize(FONTS.section);
  const titleH = doc.heightOfString("INMUEBLE", { width: textW });

  doc.font("Helvetica").fontSize(FONTS.address);
  const addrH = doc.heightOfString(recibo.direccion, {
    width: textW,
    lineGap: SPACING.lineGap,
  });

  doc.font("Helvetica-Bold").fontSize(FONTS.address);
  const deptoH = doc.heightOfString(deptoText, {
    width: textW,
    lineGap: SPACING.lineGap,
  });

  const inmuebleH =
    boxPad +
    titleH +
    SPACING.labelValue +
    addrH +
    SPACING.labelValue +
    deptoH +
    boxPad;

  doc
    .roundedRect(innerX, inmuebleY, innerW, inmuebleH, 3)
    .fillColor(COLORS.primaryLight)
    .fill();

  let textY = inmuebleY + boxPad;
  doc
    .font("Helvetica-Bold")
    .fontSize(FONTS.section)
    .fillColor(COLORS.primary)
    .text("INMUEBLE", textX, textY, { width: textW });

  textY = doc.y + SPACING.labelValue;
  doc
    .font("Helvetica")
    .fontSize(FONTS.address)
    .fillColor(COLORS.text)
    .text(recibo.direccion, textX, textY, {
      width: textW,
      lineGap: SPACING.lineGap,
    });

  textY = doc.y + SPACING.labelValue;
  doc
    .font("Helvetica-Bold")
    .fontSize(FONTS.address)
    .fillColor(COLORS.text)
    .text(deptoText, textX, textY, { width: textW, lineGap: SPACING.lineGap });

  currentY = inmuebleY + inmuebleH + SPACING.block;

  // Sección: concepto y periodo
  currentY = drawField(doc, innerX, currentY, innerW, "CONCEPTO", recibo.concepto);
  currentY = drawField(doc, innerX, currentY, innerW, "PERIODO", recibo.periodo, {
    valueBold: true,
  });

  // Caja de importe
  const amountBoxH = 44;
  doc
    .roundedRect(innerX, currentY, innerW, amountBoxH, 3)
    .fillColor(COLORS.amountBg)
    .fill();

  doc
    .roundedRect(innerX, currentY, innerW, amountBoxH, 3)
    .lineWidth(0.5)
    .strokeColor(COLORS.accent)
    .stroke();

  doc
    .font("Helvetica")
    .fontSize(FONTS.amountLabel)
    .fillColor(COLORS.accent)
    .text("IMPORTE", innerX + 6, currentY + 5, { width: innerW - 12 });

  doc
    .font("Helvetica-Bold")
    .fontSize(FONTS.amountValue)
    .fillColor(COLORS.accent)
    .text(recibo.montoNumero, innerX + 6, currentY + 17, {
      width: innerW - 12,
      lineGap: SPACING.lineGap,
    });

  doc
    .font("Helvetica")
    .fontSize(FONTS.amountLetter)
    .fillColor(COLORS.textMuted)
    .text(recibo.montoLetra, innerX + 6, currentY + 32, {
      width: innerW - 12,
      lineGap: SPACING.lineGap,
    });

  currentY += amountBoxH + SPACING.block;

  currentY = drawField(doc, innerX, currentY, innerW, "FORMA DE PAGO", recibo.formaPago);

  // Firmas
  const firmaY = y + RECEIPT_HEIGHT - pad - 22;
  const firmaW = (innerW - 8) / 2;

  doc
    .moveTo(innerX, firmaY)
    .lineTo(innerX + firmaW, firmaY)
    .strokeColor(COLORS.text)
    .lineWidth(0.5)
    .stroke();

  doc
    .moveTo(innerX + firmaW + 8, firmaY)
    .lineTo(innerX + innerW, firmaY)
    .strokeColor(COLORS.text)
    .lineWidth(0.5)
    .stroke();

  doc
    .font("Helvetica")
    .fontSize(FONTS.signature)
    .fillColor(COLORS.textMuted)
    .text("Firma del arrendador", innerX, firmaY + 6, {
      width: firmaW,
      align: "center",
      lineGap: SPACING.lineGap,
    });

  doc.text("Firma del inquilino", innerX + firmaW + 8, firmaY + 6, {
    width: firmaW,
    align: "center",
  });
}

function generarPDF(recibos, outputPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "LETTER",
      margin: 0,
      autoFirstPage: true,
    });

    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    recibos.forEach((recibo, index) => {
      if (index > 0 && index % RECEIPTS_PER_PAGE === 0) {
        doc.addPage({ size: "LETTER", margin: 0 });
      }

      const pageIndex = index % RECEIPTS_PER_PAGE;
      const col = pageIndex % COLS;
      const row = Math.floor(pageIndex / COLS);

      dibujarRecibo(doc, recibo, col, row);
    });

    doc.end();

    stream.on("finish", () => resolve(outputPath));
    stream.on("error", reject);
  });
}

async function main() {
  const outputDir = path.join(__dirname, "output");
  fs.mkdirSync(outputDir, { recursive: true });

  console.log(`Generando ${estudiantes.length} archivos (Carta, ${MESES.length} recibos c/u)...\n`);

  for (const estudiante of estudiantes) {
    const recibos = construirRecibosEstudiante(estudiante);
    const outputPath = path.join(outputDir, nombreArchivo(estudiante));

    await generarPDF(recibos, outputPath);

    console.log(`${estudiante.nombre}`);
    console.log(`  → ${outputPath}`);
  }

  console.log(`\nListo: ${estudiantes.length} PDFs en ${outputDir}`);
}

main().catch((error) => {
  console.error("Error al generar recibos:", error.message);
  process.exit(1);
});
