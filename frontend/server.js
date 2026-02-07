/**
 * Simple HTTP Server for Frontend
 * Run with: node server.js
 */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 3000;
const HOST = "localhost";

// MIME types
const mimeTypes = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "application/javascript",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml"
};

// Create HTTP server
const server = http.createServer((req, res) => {
    // Log request
    console.log(`📨 ${req.method} ${req.url}`);
    
    // Default to index.html
    let filePath = req.url === "/" ? "/index.html" : req.url;
    filePath = path.join(__dirname, filePath);
    
    // Get file extension
    const extname = String(path.extname(filePath)).toLowerCase();
    const contentType = mimeTypes[extname] || "application/octet-stream";
    
    // Read and serve file
    fs.readFile(filePath, (err, content) => {
        if (err) {
            // File not found
            res.writeHead(404, { "Content-Type": "text/html" });
            res.end("<h1>404 - File Not Found</h1>", "utf-8");
        } else {
            // Serve file
            res.writeHead(200, { 
                "Content-Type": contentType,
                "Access-Control-Allow-Origin": "*"
            });
            res.end(content, "utf-8");
        }
    });
});

// Start server
server.listen(PORT, HOST, () => {
    console.log(`🚀 Frontend server running at http://${HOST}:${PORT}`);
    console.log(`📂 Serving files from: ${__dirname}`);
    console.log(`\n✅ Open http://localhost:3000 in your browser`);
});

// Handle shutdown
process.on("SIGINT", () => {
    console.log("\n🛑 Server stopped");
    process.exit();
});
