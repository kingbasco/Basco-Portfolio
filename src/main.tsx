import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

/* /admin loads the editor on its own, so visitors never download it. */
const Admin = lazy(() => import("./admin/Admin.tsx"));
const isAdmin = /^\/admin(\/|$)/.test(window.location.pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ""), ""));

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
