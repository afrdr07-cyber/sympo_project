export async function createReportPdf(title: string, rows: string[][]) {
  const pdfLib = await import('pdf-lib');
  const { PDFDocument, rgb, StandardFonts } = pdfLib as typeof import('pdf-lib');

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([700, 900]);
  const font = await pdfDoc.embedFont((StandardFonts as unknown) as string);
  const titleFontSize = 24;
  const textFontSize = 11;

  page.drawText(title, {
    x: 40,
    y: 840,
    size: titleFontSize,
    font,
    color: rgb(0.07, 0.2, 0.4),
  });

  const startY = 800;
  const rowHeight = 20;
  rows.forEach((row, rowIndex) => {
    row.forEach((cell, columnIndex) => {
      page.drawText(cell, {
        x: 40 + columnIndex * 180,
        y: startY - rowIndex * rowHeight,
        size: textFontSize,
        font,
        color: rgb(0.1, 0.1, 0.1),
      });
    });
  });

  const pdfBytes = await pdfDoc.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}
