const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

// Create a browser entry point
const browserEntry = `
import { mdToHtml } from '../src/index';

// Export for use in browser
if (typeof window !== 'undefined') {
  window.mdToHtml = mdToHtml;
}

export { mdToHtml };
`;

// Write temporary entry file
const tempEntryPath = path.join(__dirname, 'demo-entry.ts');
fs.writeFileSync(tempEntryPath, browserEntry);

// Build for browser
esbuild.build({
  entryPoints: [tempEntryPath],
  bundle: true,
  outfile: path.join(__dirname, '..', 'dist', 'browser-bundle.js'),
  format: 'esm',
  platform: 'browser',
  target: ['es2020'],
  external: [],
  define: {
    'process.env.NODE_ENV': '"production"'
  }
}).then(() => {
  console.log('Browser bundle built successfully!');
  // Clean up temp file
  fs.unlinkSync(tempEntryPath);
}).catch((error) => {
  console.error('Build failed:', error);
  // Clean up temp file
  if (fs.existsSync(tempEntryPath)) {
    fs.unlinkSync(tempEntryPath);
  }
  process.exit(1);
});
