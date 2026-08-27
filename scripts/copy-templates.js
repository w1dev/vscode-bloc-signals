#!/usr/bin/env node
/**
 * Copia todos los archivos `src/templates/*.template` a `out/templates/`.
 */
const fs = require('fs');
const path = require('path');

const SRC_DIR = path.join(__dirname, '..', 'src', 'templates');
const OUT_DIR = path.join(__dirname, '..', 'out', 'templates');

fs.mkdirSync(OUT_DIR, { recursive: true });

let count = 0;
for (const file of fs.readdirSync(SRC_DIR)) {
    if (file.endsWith('.template')) {
        fs.copyFileSync(
            path.join(SRC_DIR, file),
            path.join(OUT_DIR, file),
        );
        count += 1;
    }
}

console.log(`[copy-templates] ${count} archivo(s) copiado(s).`);
