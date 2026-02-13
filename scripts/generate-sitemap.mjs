import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Fix __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== CONFIG =====
const SITE_URL = "https://yourdomain.com"; // change this
const OUTPUT_PATH = path.join(process.cwd(), "public", "sitemap.xml");

// Try both Next.js structures
const ROUTES_DIRS = ["app", "pages"];

// ===== HELPERS =====

function walkDir(dir, filelist = []) {
  if (!fs.existsSync(dir)) return filelist;

  const files = fs.readdirSync(dir);

  files.forEach(file => {
    const filepath = path.join(dir, file);
    const stat = fs.statSync(filepath);

    if (stat.isDirectory()) {
      walkDir(filepath, filelist);
    } else {
      filelist.push(filepath);
    }
  });

  return filelist;
}

function cleanRoute(filePath, baseDir) {
  let route = filePath
    .replace(baseDir, "")
    .replace(/\\/g, "/")
    .replace(/(page|index)\.(js|jsx|ts|tsx)$/, "")
    .replace(/\.(js|jsx|ts|tsx)$/, "");

  if (route === "") return "/";
  return route.startsWith("/") ? route : `/${route}`;
}

// ===== MAIN =====

let routes = new Set(["/"]);

ROUTES_DIRS.forEach(dirName => {
  const basePath = path.join(process.cwd(), dirName);

  if (!fs.existsSync(basePath)) return;

  const files = walkDir(basePath);

  files.forEach(file => {
    if (
      file.match(/\.(js|jsx|ts|tsx)$/) &&
      !file.includes("api")
    ) {
      const route = cleanRoute(file, basePath);
      routes.add(route);
    }
  });
});

// Build XML
const urls = [...routes]
  .map(route => {
    return `
  <url>
    <loc>${SITE_URL}${route}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
  })
  .join("");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;

// Ensure public folder exists
if (!fs.existsSync(path.dirname(OUTPUT_PATH))) {
  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
}

fs.writeFileSync(OUTPUT_PATH, sitemap.trim());

console.log("✅ Sitemap generated at:", OUTPUT_PATH);
