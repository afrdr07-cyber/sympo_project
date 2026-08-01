import { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QRCodePreviewProps {
  value: string;
  size?: number;
}

export default function QRCodePreview({ value, size = 120 }: QRCodePreviewProps) {
  const [src, setSrc] = useState<string>('');

  useEffect(() => {
    QRCode.toDataURL(value, { width: size, margin: 2 })
      .then(setSrc)
      .catch(() => setSrc(''));
  }, [value, size]);

  if (!src) {
    return <div className="h-[120px] w-[120px] rounded-3xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900" />;
  }

  return <img src={src} alt="QR code" width={size} height={size} className="rounded-3xl" />;
}
