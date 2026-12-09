import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/TAI_landing_page/',
  plugins: [react()],
  assetsInclude: ['**/*.glb'],
});
