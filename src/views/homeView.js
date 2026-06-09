import Sidebar, { initSidebar } from "@components/Sidebar";
import { getSession, showToast } from "@/utils";
import { getShows } from "@services/show.service";
import { getReservations } from "@services/reservation.service";

// Renderiza el dashboard principal (home)
export default function homeView() {
  const user = getSession();

  // Iniciamos el sidebar después de que el DOM esté listo
  setTimeout(() => {
    initSidebar();
    loadDashboard(user);
  }, 0);

  return `
    <div class="app-layout">

      ${Sidebar("home")}

      <main class="main-content">

        <!-- Saludo personalizado -->
        <div class="page-header">
          <div>
            <h1 class="page-title">
              Hola, ${user?.name} 👋
            </h1>
            <p class="page-subtitle">
              ${user?.role === "admin"
                ? "Panel de administración — CineMax"
                : "Bienvenido a tu espacio de reservas"}
            </p>
          </div>
        </div>

        <!-- Estadísticas (solo admin) -->
        ${user?.role === "admin" ? `
          <div class="stats-grid" id="statsGrid">
            <div class="stat-card">
              <div class="stat-number" id="statShows">—</div>
              <div class="stat-label">Funciones activas</div>
            </div>
            <div class="stat-card">
              <div class="stat-number" id="statReservations">—</div>
              <div class="stat-label">Total reservas</div>
            </div>
            <div class="stat-card">
              <div class="stat-number" id="statPending">—</div>
              <div class="stat-label">Pendientes</div>
            </div>
            <div class="stat-card">
              <div class="stat-number" id="statConfirmed">—</div>
              <div class="stat-label">Confirmadas</div>
            </div>
          </div>
        ` : ""}

        <!-- Accesos rápidos -->
        <div class="cards-grid">

          <div class="card" style="cursor:pointer" data-nav="/shows">
            <h3 style="font-size:1.1rem; font-weight:700; margin-bottom:0.5rem">🎬 Cartelera</h3>
            <p style="font-size:0.875rem; color:var(--text-secondary)">
              ${user?.role === "admin"
                ? "Gestiona las funciones, crea y edita la cartelera."
                : "Explora las funciones disponibles y reserva tus entradas."}
            </p>
          </div>

          <div class="card" style="cursor:pointer" data-nav="/reservations">
            <h3 style="font-size:1.1rem; font-weight:700; margin-bottom:0.5rem">🎟️ Reservas</h3>
            <p style="font-size:0.875rem; color:var(--text-secondary)">
              ${user?.role === "admin"
                ? "Gestiona todas las reservas y aprueba o cancela solicitudes."
                : "Consulta y gestiona tus reservas activas."}
            </p>
          </div>

        </div>

      </main>
    </div>
  `;
}

// Carga las estadísticas del dashboard (solo admin)
const loadDashboard = async (user) => {
  if (user?.role !== "admin") return;

  try {
    const [shows, reservations] = await Promise.all([
      getShows(),
      getReservations(user),
    ]);

    const active    = shows.filter(s => s.status === "active").length;
    const pending   = reservations.filter(r => r.status === "pending").length;
    const confirmed = reservations.filter(r => r.status === "confirmed").length;

    document.getElementById("statShows").textContent        = active;
    document.getElementById("statReservations").textContent = reservations.length;
    document.getElementById("statPending").textContent      = pending;
    document.getElementById("statConfirmed").textContent    = confirmed;

  } catch (err) {
    showToast("No se pudieron cargar las estadísticas.", "error");
  }

  // Cards de acceso rápido también navegan al hacer click
  document.querySelectorAll("[data-nav]").forEach(card => {
    card.addEventListener("click", () => {
      import("@/router/router").then(({ navigateTo }) => navigateTo(card.dataset.nav));
    });
  });
};
