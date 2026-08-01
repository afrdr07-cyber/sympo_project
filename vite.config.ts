import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 4173,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('xlsx') || id.includes('jszip')) return 'vendor_xlsx_jszip';
            if (id.includes('pdf-lib')) return 'vendor_pdf_lib';
            if (id.includes('@monaco-editor')) return 'vendor_monaco';
            if (id.includes('qr-scanner')) return 'vendor_qr_scanner';
            return 'vendor';
          }
        },
      },
    },
  },
});
