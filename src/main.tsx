import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { isAppHost } from "./utils/host";
import "./index.css";

const marketingPaths = new Set([
  "/",
  "/about",
  "/services",
  "/sectors",
  "/projects",
  "/contact",
  "/faq",
  "/privacy-policy",
  "/terms-of-service",
  "/tools/cost-estimator",
  "/tools/tender-upload",
  "/tools/timeline-predictor",
  "/capability",
  "/materials",
  "/project-map",
]);

function isMarketingPath(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  return marketingPaths.has(path) || /^\/projects\/[^/]+$/.test(path);
}

const appModule =
  isAppHost() || !isMarketingPath(window.location.pathname)
    ? import("./App")
    : import("./MarketingApp");

appModule.then(({ default: App }) => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
