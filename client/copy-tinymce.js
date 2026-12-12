// client/copy-tinymce.js
import fs from 'fs-extra';
import path from 'path';

const topDir = process.cwd();
fs.emptyDirSync(path.join(topDir, 'public', 'tinymce'));
fs.copySync(path.join(topDir, 'node_modules', 'tinymce'), path.join(topDir, 'public', 'tinymce'), { overwrite: true });
console.log('✅ TinyMCE copied to public folder');