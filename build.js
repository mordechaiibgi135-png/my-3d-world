const fs = require('fs');
const path = require('path');

function bundleModules(entryFile, visited = new Set()) {
    const fullPath = path.resolve(entryFile);
    if (visited.has(fullPath)) return '';
    visited.add(fullPath);

    let code = fs.readFileSync(fullPath, 'utf8');
    const dir = path.dirname(fullPath);
    let importsCode = '';

    // 1. איסוף כל קובצי ה-JS המקומיים (import ... from './...')
    code = code.replace(/import\s+[\s\S]*?\s+from\s+['"](\.[^'"]+)['"];?\r?\n?/g, (_, relPath) => {
        const target = path.resolve(dir, relPath);
        importsCode += bundleModules(target, visited) + '\n';
        return '';
    });

    // הסרת ייבוא חיצוני של THREE מתוך הקובץ הפנימי
    code = code.replace(/import\s+\*\s+as\s+THREE\s+from\s+['"]three['"];?\r?\n?/g, '');

    // 2. חשיפת ה-exportים ברמה הגלובלית של הבנדל תוך שמירה על בידוד מלא לשאר המשתנים!
    code = code.replace(/export\s+default\s+/g, '');
    code = code.replace(/export\s+class\s+([A-Za-z0-9_$]+)/g, 'var $1 = class $1');
    code = code.replace(/export\s+function\s+([A-Za-z0-9_$]+)/g, 'var $1 = function $1');
    code = code.replace(/export\s+(const|let|var)\s+/g, 'var ');

    // עטיפת כל קובץ ב-Scope פרטי { ... } למניעת התנגשות שמות משתנים/פונקציות פנימיות!
    return `${importsCode}\n// --- ${path.basename(fullPath)} ---\n{\n${code}\n}`;
}

let html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('style.css', 'utf8');
const jsBundle = bundleModules('./js/main.js');

html = html.replace(/<link\s+rel="stylesheet"\s+href="style\.css"\s*\/?>/i, `<style>\n${css}\n</style>`);

html = html.replace(
    /<script\s+type="module"\s+src="\.\/js\/main\.js"><\/script>/i,
    `<script type="module">\nimport * as THREE from 'three';\n${jsBundle}\n</script>`
);

fs.writeFileSync('game-single.html', html, 'utf8');
console.log('✅ נוצר בהצלחה הקובץ המאוחד והמבודד: game-single.html');

