const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.js') || file.endsWith('.jsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk(srcDir);
let changedFiles = 0;

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;

    // 1. Remove unused motion import
    content = content.replace(/import\s*\{\s*motion\s*\}\s*from\s*['"]framer-motion['"];?\s*\n?/g, '');
    
    // If motion is part of a larger import, this regex won't catch it. 
    // Let's also replace `motion, ` or `, motion` just in case.
    content = content.replace(/import\s*\{([^}]*)\b(motion\b\s*,?\s*|\s*,\s*\bmotion\b)([^}]*)\}\s*from\s*['"]framer-motion['"]/g, (match, p1, p2, p3) => {
        let inside = (p1 + p3).trim().replace(/,\s*$/, '').replace(/^,\s*/, '');
        if (!inside) return ''; // if nothing left, remove whole line (handled above mostly)
        return `import { ${inside} } from 'framer-motion'`;
    });

    // 2. Remove unused err in catch (err) -> catch
    content = content.replace(/catch\s*\(\s*err\s*\)\s*\{/g, 'catch {');

    // 3. Fix unused error in ProtectedRoute.jsx
    if (file.endsWith('ProtectedRoute.jsx')) {
        content = content.replace(/catch\s*\(\s*error\s*\)\s*\{/g, 'catch {');
    }

    // 4. Fix unused activeCategory and setActiveCategory in MyWorks.jsx
    if (file.endsWith('MyWorks.jsx')) {
        content = content.replace(/const\s*\[\s*activeCategory\s*,\s*setActiveCategory\s*\]\s*=\s*useState\([^)]*\);?\s*\n?/g, '');
    }

    if (content !== original) {
        fs.writeFileSync(file, content, 'utf8');
        changedFiles++;
        console.log('Fixed', file);
    }
});

console.log(`Fixed ${changedFiles} files.`);
