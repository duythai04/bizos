import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@fontsource/be-vietnam-pro/400.css";
import "@fontsource/be-vietnam-pro/500.css";
import "@fontsource/be-vietnam-pro/600.css";
import "@fontsource/be-vietnam-pro/700.css";
import "@fontsource/be-vietnam-pro/800.css";

import { env } from "@/config/env";
import { siteConfig } from "@/config/site";
import App from "./App";
import "./index.css";

document.title = env.isDevelopment
  ? `${siteConfig.name} - Development`
  : siteConfig.seo.title;

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
