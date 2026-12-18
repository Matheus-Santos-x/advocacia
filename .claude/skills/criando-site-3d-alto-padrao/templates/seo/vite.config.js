import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { seoPlugin } from './scripts/seo/plugin-seo.mjs';
import { CLIENTE } from './src/data/cliente.js';
import { FAQ } from './src/data/site.js'; // ajuste: de onde vêm as perguntas do FAQ

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    react(),
    // <head> completo (título, Open Graph, Twitter, JSON-LD LocalBusiness + FAQPage) a partir dos dados do cliente
    seoPlugin({
      cliente: CLIENTE,
      faq: FAQ.items.map((item) => ({ pergunta: item.question, resposta: item.answer })),
    }),
  ],
  build: {
    // O build de servidor (pré-renderização) só gera o HTML; não copia public/ de novo
    copyPublicDir: !isSsrBuild,
  },
  ssr: {
    // gsap/lenis/lucide entram no pacote do servidor (evita erro de módulo ESM no Node)
    noExternal: true,
  },
  server: {
    host: true,
    port: 5173,
  },
}));
