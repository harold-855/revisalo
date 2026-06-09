import { getSession } from "@/utils";
import { navigateTo } from "@/router/router";

// Genera el HTML del sidebar lateral
// Recibe el nombre del enlace activo para resaltarlo
export default function Sidebar(activePage = "") {
  const user = getSession();
  const isAdmin = user?.role === "admin";

  return `
    <aside class="sidebar">

      <!-- Logo -->
      <div class="sidebar-logo">
        Cine<span>Max</span>
      </div>

      <!-- Navegación principal -->
      <nav class="sidebar-nav">
        <span class="nav-section-label">Menú</span>

        <!-- Home: disponible para todos -->
        <button
          class="nav-link ${activePage === "home" ? "active" : ""}"
          data-nav="/home"
        >
          🏠 Inicio
        </button>

        <!-- Cartelera: disponible para todos -->
        <button
          class="nav-link ${activePage === "shows" ? "active" : ""}"
          data-nav="/shows"
        >
          🎬 Cartelera
        </button>

        <!-- Reservas: disponible para todos -->
        <button
          class="nav-link ${activePage === "reservations" ? "active" : ""}"
          data-nav="/reservations"
        >
          🎟️ Mis reservas
        </button>

        <!-- Sección exclusiva de administrador -->
        ${isAdmin ? `
          <span class="nav-section-label">Admin</span>

          <button
            class="nav-link ${activePage === "admin-shows" ? "active" : ""}"
            data-nav="/shows"
          >
            ⚙️ Gestionar funciones
          </button>

          <button
            class="nav-link ${activePage === "admin-reservations" ? "active" : ""}"
            data-nav="/reservations"
          >
            📋 Todas las reservas
          </button>
        ` : ""}
      </nav>

      <!-- Footer con info del usuario y acciones -->
      <div class="sidebar-footer">

        <!-- Botón de dark mode -->
        <button class="nav-link" id="darkModeBtn">
          🌙 Modo oscuro
        </button>

        <!-- Info del usuario actual -->
        <div class="sidebar-user">
          <strong>${user?.name || "Usuario"}</strong>
          ${user?.role === "admin" ? "Administrador" : "Usuario estándar"}
        </div>

        <!-- Cerrar sesión -->
        <button class="nav-link" style="color:#ff6b6b" id="logoutBtn">
          🚪 Cerrar sesión
        </button>

      </div>
    </aside>
  `;
}

// Adjunta los event listeners del sidebar
// Debe llamarse después de que el sidebar esté en el DOM
export const initSidebar = () => {
  // Navegación por los botones con data-nav
  document.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", () => {
      navigateTo(btn.dataset.nav);
    });
  });

  // Dark mode toggle
  document.getElementById("darkModeBtn")?.addEventListener("click", () => {
    // Importamos dinámicamente para evitar circular dependency
    import("@/utils").then(({ toggleDarkMode }) => toggleDarkMode());
  });

  // Logout: limpia sesión y vuelve al login
  document.getElementById("logoutBtn")?.addEventListener("click", () => {
    import("@services/auth.service").then(({ logout }) => {
      logout();
      navigateTo("/login");
    });
  });
};
