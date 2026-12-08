import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(scriptDir, "../dist");
const builtIndexPath = path.join(distDir, "index.html");
const defaultOgImage =
  "https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&q=80&w=1200&h=630&fit=crop";

const routes = [
  {
    route: "/",
    modulePath: "/src/pages/Home.tsx",
    exportName: "Home",
    title: "TNA Provider | Commercial Fitouts, Shopfitting & Joinery Sydney",
    description:
      "Sydney-based commercial construction and joinery company. Custom joinery, shopfitting, and fitout services for retail, hospitality, and office spaces across NSW and Australia.",
    canonical: "https://tnaprovider.com.au/",
  },
  {
    route: "/services",
    modulePath: "/src/pages/Services.tsx",
    exportName: "Services",
    title: "Our Services | Commercial Fitouts, Joinery & Shopfitting Sydney",
    description:
      "Explore TNA Provider's full range of services: custom joinery manufacturing, shopfitting, commercial construction, cabinet making, and design & planning.",
    canonical: "https://tnaprovider.com.au/services",
    ogImage: defaultOgImage,
  },
  {
    route: "/projects",
    modulePath: "/src/pages/Projects.tsx",
    exportName: "Projects",
    title: "Our Projects | Commercial Fitouts & Joinery Portfolio | TNA Provider",
    description:
      "View TNA Provider's portfolio of commercial fitouts, custom joinery, and construction projects across retail, hospitality, office, and residential sectors.",
    canonical: "https://tnaprovider.com.au/projects",
  },
  {
    route: "/contact",
    modulePath: "/src/pages/Contact.tsx",
    exportName: "Contact",
    title: "Contact TNA Provider | Get a Quote for Your Commercial Project",
    description:
      "Contact TNA Provider for a quote on your commercial fitout, joinery, or construction project. Sydney-based team serving all of Australia.",
    canonical: "https://tnaprovider.com.au/contact",
    ogImage: defaultOgImage,
  },
];

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function withRouteMetadata(html, { title, description, canonical, ogImage = defaultOgImage }) {
  const escapedTitle = escapeHtml(title);
  const escapedDescription = escapeHtml(description);
  const escapedCanonical = escapeHtml(canonical);
  const escapedOgImage = escapeHtml(ogImage);
  const metadata = [
    `<title>${escapedTitle}</title>`,
    `<meta name="description" content="${escapedDescription}" />`,
    `<link rel="canonical" href="${escapedCanonical}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:url" content="${escapedCanonical}" />`,
    `<meta property="og:title" content="${escapedTitle}" />`,
    `<meta property="og:description" content="${escapedDescription}" />`,
    `<meta property="og:image" content="${escapedOgImage}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:url" content="${escapedCanonical}" />`,
    `<meta name="twitter:title" content="${escapedTitle}" />`,
    `<meta name="twitter:description" content="${escapedDescription}" />`,
    `<meta name="twitter:image" content="${escapedOgImage}" />`,
  ].join("\n    ");

  const cleanHead = html
    .replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+name=["']description["'][^>]*\/?>/gi, "")
    .replace(/<meta\s+property=["']og:(?:type|url|title|description|image)["'][^>]*\/?>/gi, "")
    .replace(/<meta\s+name=["']twitter:(?:card|url|title|description|image)["'][^>]*\/?>/gi, "")
    .replace(/<link\s+rel=["']canonical["'][^>]*\/?>/gi, "");

  if (!cleanHead.includes("</head>")) {
    throw new Error("Built index.html is missing its closing head tag");
  }
  return cleanHead.replace("</head>", `    ${metadata}\n  </head>`);
}

async function prerender() {
  const template = await fs.readFile(builtIndexPath, "utf8");
  if (!template.includes('<div id="root"></div>')) {
    throw new Error("Built index.html is missing the React root element");
  }

  const vite = await createServer({
    configFile: path.resolve(scriptDir, "../vite.config.ts"),
    server: { middlewareMode: true },
    appType: "custom",
  });

  try {
    for (const pageConfig of routes) {
      const pageModule = await vite.ssrLoadModule(pageConfig.modulePath);
      const Page = pageModule[pageConfig.exportName];
      if (!Page) {
        throw new Error(`Could not load ${pageConfig.exportName} from ${pageConfig.modulePath}`);
      }

      const renderedPage = renderToString(
        React.createElement(
          MemoryRouter,
          { initialEntries: [pageConfig.route] },
          React.createElement(Page),
        ),
      );
      const html = withRouteMetadata(template, pageConfig).replace(
        '<div id="root"></div>',
        `<div id="root">${renderedPage}</div>`,
      );
      const outputPath = path.join(distDir, pageConfig.route.slice(1), "index.html");

      await fs.mkdir(path.dirname(outputPath), { recursive: true });
      await fs.writeFile(outputPath, html);
      console.log(`Prerendered ${pageConfig.route} -> ${path.relative(distDir, outputPath)}`);
    }
  } finally {
    await vite.close();
  }
}

prerender().catch((error) => {
  console.error("Prerender failed:", error);
  process.exitCode = 1;
});
