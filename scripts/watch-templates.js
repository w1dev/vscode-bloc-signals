#!/usr/bin/env node
/**
 * Vigila cambios en `src/templates/*.template` y los copia a `out/templates/`.
 * Se usa junto a `tsc -watch` para mantener el output sincronizado.
 */
const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, '..', 'src', 'templates');
const OUT_DIR = path.join(__dirname, '..', 'out', 'templates');

function copyAll() {
    fs.mkdirSync(OUT_DIR, { recursive: true });
    for (const file of fs.readdirSync(SRC_DIR)) {
        if (file.endsWith('.template')) {
            fs.copyFileSync(
                path.join(SRC_DIR, file),
                path.join(OUT_DIR, file),
            );
            console.log(`[templates] copiado: ${file}`);
        }
    }
}

copyAll();

fs.watch(SRC_DIR, (_event, filename) => {
    if (filename && filename.endsWith('.template')) {
        fs.mkdirSync(OUT_DIR, { recursive: true });
        fs.copyFileSync(
            path.join(SRC_DIR, filename),
            path.join(OUT_DIR, filename),
        );
        console.log(`[templates] actualizado: ${filename}`);
    }
});
