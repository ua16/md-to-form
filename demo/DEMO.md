# Running the Web Demo

The web demo is an interactive HTML page that showcases the md-to-form library functionality.

## Quick Start

1. Build the library and browser bundle:
   ```bash
   pnpm run demo:web
   ```
   This will build everything and start a local web server.

2. Open your browser and navigate to:
   ```
   http://localhost:3000/demo.html
   ```

## Alternative: Manual Steps

If you prefer to run the steps separately:

1. Build the TypeScript library:
   ```bash
   pnpm run build
   ```

2. Build the browser bundle:
   ```bash
   pnpm run build:demo
   ```

3. Start the web server:
   ```bash
   pnpm run serve
   ```

4. Open `http://localhost:3000/demo.html` in your browser

## Features

The web demo includes:

- **Example 1**: Simple contact form with input, select, textarea, and button
- **Example 2**: Registration form with multiple input types
- **Example 3**: Survey form
- **Interactive Editor**: Try your own markdown with form directives

## Note

The demo must be served from a web server (not opened as a file:// URL) due to ES module restrictions. The `serve` script provides a simple HTTP server for this purpose.
