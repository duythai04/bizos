import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { env } from "@/config/env";
import App from "./App";
import "./index.css";

document.title = env.isDevelopment
  ? `${env.appName} - Development`
  : env.appName;

if (env.enableDebug) {
  console.info("BizOS environment", env);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
