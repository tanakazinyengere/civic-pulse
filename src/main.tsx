import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Install still works on browsers that manage the worker themselves.
    });
  });
}

createRoot(document.getElementById("root")!).render(<App />);
