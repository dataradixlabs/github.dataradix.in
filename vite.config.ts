import { defineConfig } from 'vite'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'


function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

export default defineConfig({
  base: '/',
  plugins: [
    figmaAssetResolver(),
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter(
          dep =>
            !dep.includes('vendor-spline') &&
            !dep.includes('vendor-recharts') &&
            !dep.includes('vendor-hls') &&
            !dep.includes('vendor-shaders')
        ),
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Isolate 3D physics and runtime libraries
          if (id.includes('@splinetool')) {
            return 'vendor-spline';
          }
          // Isolate shader packages
          if (id.includes('@paper-design/shaders')) {
            return 'vendor-shaders';
          }
          // Isolate charts
          if (id.includes('recharts')) {
            return 'vendor-recharts';
          }
          // Isolate media / HLS streaming
          if (id.includes('hls.js')) {
            return 'vendor-hls';
          }
        },
      },
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
})
