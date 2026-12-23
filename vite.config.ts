import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { adminAuthPlugin } from './scripts/adminAuthMiddleware.ts';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), adminAuthPlugin()],
});
