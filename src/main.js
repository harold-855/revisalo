import "@/style.css";
import { router } from "@/router/router";
import { loadDarkMode } from "@/utils";

// Aplica preferencia de dark mode antes de renderizar (evita parpadeo)
loadDarkMode();

// Inicia el router cuando el DOM esté listo
document.addEventListener("DOMContentLoaded", () => {
  router();
});
