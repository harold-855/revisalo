import { isAuthenticated, isAdmin } from "@/utils";

// ─── Importación de vistas ─────────────────────────────────
import loginView     from "@views/loginView";
import homeView      from "@views/homeView";
import showsView     from "@views/showsView";
import reservationsView from "@views/reservationsView";
import notFoundView  from "@views/notFoundView";

// ─── Tabla de rutas ───────────────────────────────────────
// Cada entrada define la vista y si requiere autenticación o rol admin
const routes = {
  "/":            { view: loginView,        auth: false },
  "/login":       { view: loginView,        auth: false },
  "/home":        { view: homeView,         auth: true  },
  "/shows":       { view: showsView,        auth: true  },
  "/reservations":{ view: reservationsView, auth: true  },
};

// ─── Navegación programática ──────────────────────────────
// Cambia la URL sin recargar y ejecuta el router
export const navigateTo = (path) => {
  history.pushState({}, "", path);
  router();
};

// ─── Router principal ─────────────────────────────────────
export const router = () => {
  const app = document.querySelector("#app");
  const path = window.location.pathname;

  const route = routes[path];

  // Ruta no encontrada → 404
  if (!route) {
    app.innerHTML = notFoundView();
    return;
  }

  // Guard de autenticación: si la ruta requiere login y no hay sesión
  if (route.auth && !isAuthenticated()) {
    navigateTo("/login");
    return;
  }

  // Si ya está autenticado e intenta ir al login, redirige al home
  if (!route.auth && isAuthenticated()) {
    navigateTo("/home");
    return;
  }

  // Renderiza la vista correspondiente
  app.innerHTML = route.view();
};

// Escuchar el botón "atrás/adelante" del navegador
window.addEventListener("popstate", router);
