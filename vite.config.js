import { defineConfig } from 'vite';

export default defineConfig({
  // Development server config
  server: {
    port: 5173,
    open: true,
  },
  
  // Build config
  build: {
    target: 'esnext',
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          gsap: ['gsap'],
        },
      },
    },
  },
  
  // Asset handling
  assetsInclude: ['**/*.glb', '**/*.gltf', '**/*.hdr'],
  
  // Optimization
  optimizeDeps: {
    include: ['three', 'gsap'],
  },
});
