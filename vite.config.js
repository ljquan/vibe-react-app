import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { visualizer } from 'rollup-plugin-visualizer';
import path from 'path';
var appVersion = process.env.VITE_APP_VERSION || '1.0.0';
export default defineConfig({
    base: '/vibe-react-app/',
    root: 'src',
    envDir: '../',
    publicDir: '../public',
    plugins: [
        react(),
        tailwindcss(),
        visualizer({
            filename: path.resolve(__dirname, 'dist/stats.html'),
            gzipSize: true,
            brotliSize: true,
            open: false,
        }),
    ],
    server: {
        port: 3000,
        open: true,
        strictPort: false,
        cors: true,
    },
    preview: {
        port: 4173,
        strictPort: false,
    },
    build: {
        outDir: '../dist',
        emptyOutDir: true,
        sourcemap: false,
        chunkSizeWarningLimit: 1000,
        rollupOptions: {
            output: {
                manualChunks: {
                    react: ['react', 'react-dom'],
                },
                entryFileNames: 'assets/[name]-[hash].js',
                chunkFileNames: 'assets/[name]-[hash].js',
                assetFileNames: 'assets/[name]-[hash][extname]',
            },
        },
    },
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
            '@lib': path.resolve(__dirname, './src/lib'),
            '@components': path.resolve(__dirname, './src/components'),
            '@hooks': path.resolve(__dirname, './src/hooks'),
            '@utils': path.resolve(__dirname, './src/utils'),
            '@types': path.resolve(__dirname, './src/types'),
            '@constants': path.resolve(__dirname, './src/constants'),
            '@services': path.resolve(__dirname, './src/services'),
        },
    },
    define: {
        'import.meta.env.VITE_APP_VERSION': JSON.stringify(appVersion),
        __APP_VERSION__: JSON.stringify(appVersion),
    },
    test: {
        globals: true,
        environment: 'jsdom',
        setupFiles: './src/test/setup.ts',
        css: true,
    },
});
