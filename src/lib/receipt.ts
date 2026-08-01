import type { PaymentRecord, RegistrationRecord, PlatformSettings } from './types';

export async function createReceiptPdf(payment: PaymentRecord, registration: RegistrationRecord, settings: PlatformSettings) {
  const pdfLib = await import('pdf-lib');
  const { PDFDocument, rgb, StandardFonts } = pdfLib as typeof import('pdf-lib');

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([600, 780]);
  const font = await pdfDoc.embedFont((StandardFonts as unknown) as string);
  const titleFontSize = 24;
  const headingFontSize = 14;
  const textFontSize = 11;

  page.drawText('Sympo Payment Receipt', {
    x: 40,
    y: 740,
    size: titleFontSize,
    font,
    color: rgb(0.07, 0.2, 0.4),
  });

  page.drawText(`Receipt ID: ${payment.paymentId}`, { x: 40, y: 700, size: textFontSize, font });
  page.drawText(`Registration ID: ${payment.registrationId}`, { x: 40, y: 684, size: textFontSize, font });
  page.drawText(`Participant: ${registration.participantName}`, { x: 40, y: 668, size: textFontSize, font });
  page.drawText(`Email: ${registration.email}`, { x: 40, y: 652, size: textFontSize, font });
  page.drawText(`Phone: ${registration.phone}`, { x: 40, y: 636, size: textFontSize, font });

  page.drawText('Payment details', { x: 40, y: 600, size: headingFontSize, font });
  page.drawText(`Amount: ₹${payment.amount.toFixed(2)}`, { x: 40, y: 580, size: textFontSize, font });
  page.drawText(`Transaction ID: ${payment.transactionId}`, { x: 40, y: 564, size: textFontSize, font });
  page.drawText(`Status: ${payment.status}`, { x: 40, y: 548, size: textFontSize, font });

  page.drawText('Event details:', { x: 40, y: 516, size: headingFontSize, font });
  page.drawText(payment.eventIds.join(', '), { x: 40, y: 498, size: textFontSize, font, maxWidth: 520 });

  page.drawText('UPI Payment instructions', { x: 40, y: 460, size: headingFontSize, font });
  const instructionLines = settings.paymentInstructions.split('\n');
  instructionLines.forEach((line, index) => {
    page.drawText(line, { x: 40, y: 440 - index * 16, size: textFontSize, font, maxWidth: 520 });
  });

  page.drawText(`UPI ID: ${settings.upiId}`, { x: 40, y: 380 - (instructionLines.length - 1) * 16, size: textFontSize, font });

  page.drawText('Thank you for your payment.', { x: 40, y: 340 - (instructionLines.length - 1) * 16, size: textFontSize, font, color: rgb(0.1, 0.4, 0.2) });

  const pdfBytes = await pdfDoc.save();
  return new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
}
