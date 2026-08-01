import { collection, doc, getDoc, getDocs, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { db } from './firebase';
import QRCode from 'qrcode';
import { uploadFileToStorage } from './storageService';

// Types local to this module
export interface CertificateFieldConfig {
  key: string; // e.g., 'participantName', 'eventName', 'position'
  label?: string;
  x: number; // px from left
  y: number; // px from top
  fontSize?: number;
  color?: string; // hex or css color
  font?: string; // font family placeholder (we use StandardFonts)
  align?: 'left' | 'center' | 'right';
}

export interface CertificateTemplate {
  templateId: string;
  title: string;
  backgroundUrl?: string;
  width?: number; // px (optional, used for PDF dimensions)
  height?: number;
  fields: CertificateFieldConfig[];
  logoUrl?: string;
  signatureImageUrl?: string; // admin signature image overlay
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CertificateRecord {
  certificateId: string;
  templateId: string;
  userId: string;
  registrationId?: string;
  participantName: string;
  eventName: string;
  position?: string | null; // e.g., '1st Place' for winners
  issuedBy?: string; // admin uid or name
  issuedAt?: unknown;
  status: 'issued' | 'revoked';
  storageUrl?: string;
  verificationHash?: string; // SHA-256 of PDF bytes Hex
  revokedAt?: unknown;
}

const templatesCollection = collection(db, 'certificateTemplates');
const certificatesCollection = collection(db, 'certificates');

export function createTemplateId() {
  return `template-${Date.now()}`;
}

export async function uploadTemplateBackground(templateId: string, file: File) {
  const result = await uploadFileToStorage({
    path: `certificate-templates/${templateId}/${file.name}`,
    file,
    contentType: file.type || 'image/png',
  });
  return result.downloadUrl;
}

export async function saveTemplate(template: CertificateTemplate) {
  const docRef = doc(db, 'certificateTemplates', template.templateId);
  await setDoc(docRef, {
    ...template,
    createdAt: template.createdAt ?? serverTimestamp(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
}

export async function loadTemplates(): Promise<CertificateTemplate[]> {
  const snapshot = await getDocs(query(templatesCollection));
  return snapshot.docs.map((d) => ({ ...(d.data() as CertificateTemplate), templateId: d.id }));
}

export async function loadTemplateById(templateId: string): Promise<CertificateTemplate | null> {
  const snap = await getDoc(doc(db, 'certificateTemplates', templateId));
  if (!snap.exists()) return null;
  return { ...(snap.data() as CertificateTemplate), templateId: snap.id };
}

export async function saveCertificateRecord(record: CertificateRecord) {
  const docRef = doc(db, 'certificates', record.certificateId);
  await setDoc(docRef, {
    ...record,
    issuedAt: record.issuedAt ?? serverTimestamp(),
    status: record.status,
  }, { merge: true });
}

export async function loadCertificatesByUserId(userId: string): Promise<CertificateRecord[]> {
  const q = query(certificatesCollection, where('userId', '==', userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => d.data() as CertificateRecord);
}

export async function loadCertificateById(certificateId: string): Promise<CertificateRecord | null> {
  const snap = await getDoc(doc(db, 'certificates', certificateId));
  if (!snap.exists()) return null;
  return snap.data() as CertificateRecord;
}

export async function revokeCertificate(certificateId: string, adminId?: string) {
  await updateDoc(doc(db, 'certificates', certificateId), {
    status: 'revoked',
    revokedAt: serverTimestamp(),
    revokedBy: adminId ?? null,
  });
}

function hex(buffer: ArrayBuffer) {
  const b = new Uint8Array(buffer);
  return Array.from(b).map((x) => x.toString(16).padStart(2, '0')).join('');
}

async function fetchArrayBuffer(url: string) {
  const res = await fetch(url);
  return await res.arrayBuffer();
}

export async function generateCertificatePdfBytes(template: CertificateTemplate, record: CertificateRecord) {
  // Dynamic import of pdf-lib to avoid bundling into main chunk
  const pdfLib = await import('pdf-lib');
  const { PDFDocument, rgb, StandardFonts } = pdfLib as typeof import('pdf-lib');

  // Create a PDF with pdf-lib, embed background and draw fields
  const pdfDoc = await PDFDocument.create();

  // default page sizes
  const pageWidth = template.width ?? 1123; // px (approx A4 landscape 1123x794 at 96dpi)
  const pageHeight = template.height ?? 794;

  const page = pdfDoc.addPage([pageWidth, pageHeight]);

  // Embed background if present
  if (template.backgroundUrl) {
    try {
      const bgArray = await fetchArrayBuffer(template.backgroundUrl);
      let image;
      const u8 = new Uint8Array(bgArray);
      // crude detection by header
      const header = String.fromCharCode.apply(null, Array.from(u8.slice(0, 8)));
      // use PDF-lib's embedJpg or embedPng
      if (header.includes('\u00FF\u00D8')) {
        image = await pdfDoc.embedJpg(bgArray);
      } else {
        image = await pdfDoc.embedPng(bgArray);
      }
      // scale image (not used directly) and draw as full background
      image.scale(1);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: pageWidth,
        height: pageHeight,
      });
    } catch (err) {
      // ignore background errors
      console.warn('Background embed failed', err);
    }
  }

  // Choose a font
  const font = await pdfDoc.embedFont((StandardFonts as unknown) as string);

  // Draw logo if provided (top-left)
  if (template.logoUrl) {
    try {
      const logoBuf = await fetchArrayBuffer(template.logoUrl);
      const logoImg = logoBuf.byteLength ? await pdfDoc.embedPng(logoBuf).catch(async () => pdfDoc.embedJpg(logoBuf)) : null;
      if (logoImg) {
        const scale = 0.18;
        const { width: lw, height: lh } = logoImg.scale(scale);
        page.drawImage(logoImg, { x: 40, y: pageHeight - 40 - lh, width: lw, height: lh });
      }
    } catch {
      // ignore
    }
  }

  // Draw each field according to template config
  for (const field of template.fields) {
    const value = (record as unknown as Record<string, unknown>)[field.key] ?? '';
    const fontSize = field.fontSize ?? 24;
    const color = field.color ?? '#111827';
    // convert hex to rgb
    const c = color.replace('#', '');
    let r = 0.07, g = 0.07, b = 0.07;
    if (c.length === 6) {
      r = parseInt(c.slice(0, 2), 16) / 255;
      g = parseInt(c.slice(2, 4), 16) / 255;
      b = parseInt(c.slice(4, 6), 16) / 255;
    }

    const textWidth = font.widthOfTextAtSize(String(value), fontSize);
    let x = field.x;
    if (field.align === 'center') {
      x = field.x - textWidth / 2;
    } else if (field.align === 'right') {
      x = field.x - textWidth;
    }

    page.drawText(String(value), {
      x,
      y: pageHeight - field.y - fontSize, // pdf-lib origin is bottom-left; template y is top-left
      size: fontSize,
      font,
      color: rgb(r, g, b),
    });
  }

  // Embed signature image if present (bottom-right)
  if (template.signatureImageUrl) {
    try {
      const sigBuf = await fetchArrayBuffer(template.signatureImageUrl);
      const sigImg = sigBuf.byteLength ? await pdfDoc.embedPng(sigBuf).catch(async () => pdfDoc.embedJpg(sigBuf)) : null;
      if (sigImg) {
        const sScale = 0.6;
        const { width: sw, height: sh } = sigImg.scale(sScale);
        page.drawImage(sigImg, { x: pageWidth - sw - 80, y: 80, width: sw, height: sh });
      }
    } catch (e) { console.warn('signature embed failed', e); }
  }

  // Generate QR code pointing to verification URL
  try {
    const verifyUrl = `${locationOrigin()}/verify/` + record.certificateId;
    const qrDataUrl = await QRCode.toDataURL(verifyUrl, { margin: 0 });
    const qrBuf = dataUrlToArrayBuffer(qrDataUrl);
    const qrImg = await pdfDoc.embedPng(qrBuf);
    const qrSize = 120;
    page.drawImage(qrImg, { x: 40, y: 40, width: qrSize, height: qrSize });
  } catch (err) {
    console.warn('QR generation failed', err);
  }

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

function dataUrlToArrayBuffer(dataUrl: string) {
  const base64 = dataUrl.split(',')[1];
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

function locationOrigin() {
  if (typeof window !== 'undefined' && window.location) return window.location.origin;
  return 'https://example.com';
}

export async function uploadCertificatePdf(certificateId: string, pdfBytes: Uint8Array | ArrayBuffer) {
  const result = await uploadFileToStorage({
    path: `certificates/${certificateId}.pdf`,
    file: pdfBytes,
    contentType: 'application/pdf',
  });
  return result.downloadUrl;
}

export async function generateAndSaveCertificate(templateId: string, record: CertificateRecord) {
  const template = await loadTemplateById(templateId);
  if (!template) throw new Error('Template not found');

  // create certificate id
  const certificateId = `cert-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const certRecord: CertificateRecord = {
    ...record,
    certificateId,
    templateId,
    status: 'issued',
  };

  const pdfBytes = await generateCertificatePdfBytes(template, certRecord);

  // compute verification hash
  const hashBuffer = await crypto.subtle.digest('SHA-256', pdfBytes as unknown as ArrayBuffer);
  const verificationHash = hex(hashBuffer);

  const storageUrl = await uploadCertificatePdf(certificateId, pdfBytes);

  certRecord.storageUrl = storageUrl;
  certRecord.verificationHash = verificationHash;

  await saveCertificateRecord(certRecord);

  return certRecord;
}

export async function regenerateCertificate(certificateId: string) {
  const existing = await loadCertificateById(certificateId);
  if (!existing) throw new Error('Certificate not found');
  const template = await loadTemplateById(existing.templateId);
  if (!template) throw new Error('Template not found');

  const pdfBytes = await generateCertificatePdfBytes(template, existing);
  const hashBuffer = await crypto.subtle.digest('SHA-256', pdfBytes as unknown as ArrayBuffer);
  const verificationHash = hex(hashBuffer);
  const storageUrl = await uploadCertificatePdf(certificateId, pdfBytes);

  await updateDoc(doc(db, 'certificates', certificateId), {
    storageUrl,
    verificationHash,
    issuedAt: serverTimestamp(),
    status: 'issued',
  } as Partial<CertificateRecord>);

  return { storageUrl, verificationHash };
}
