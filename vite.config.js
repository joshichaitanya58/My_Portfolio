const path = require('node:path');
const { defineConfig } = require('vite');

const projectRoot = __dirname;
const sourceRoot = path.resolve(projectRoot, 'src');

module.exports = defineConfig({
    root: sourceRoot,
    publicDir: path.resolve(projectRoot, 'public'),
    server: {
        proxy: {
            '/send-email': 'http://127.0.0.1:3000',
            '/api': 'http://127.0.0.1:3000'
        }
    },
    build: {
        outDir: path.resolve(projectRoot, 'dist'),
        emptyOutDir: true,
        rollupOptions: {
            input: {
                index: path.resolve(sourceRoot, 'index.html'),
                certificates: path.resolve(sourceRoot, 'certificates.html'),
                deployPending: path.resolve(sourceRoot, 'deployPending.html'),
                inprogress: path.resolve(sourceRoot, 'inprogress.html')
            }
        }
    }
});
