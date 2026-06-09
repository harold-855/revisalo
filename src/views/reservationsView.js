import Sidebar, { initSidebar } from "@components/Sidebar";
import ReservationCard from "@components/ReservationCard";
import { getSession, isAdmin, showToast } from "@/utils";
import { getReservations, updateReservation, cancelReservation, deleteReservation } from "@services/reservation.service";
import { getShows } from "@services/show.service";

// Vista de reservas: admin ve todas, user ve solo las suyas
export default function reservationsView() {
  const user = getSession();

  setTimeout(() => {
    initSidebar();
    loadReservations(user);
  }, 0);

  return `
    <div class="app-layout">

      ${Sidebar("reservations")}

      <main class="main-content">

        <div class="page-header">
          <div>
            <h1 class="page-title">🎟️ Reservas</h1>
            <p class="page-subtitle">
              ${isAdmin() ? "Gestión de todas las reservas" : "Tus reservas activas"}
            </p>
          </div>
        </div>

        <!-- Contenedor de reservas (se llena dinámicamente) -->
        <div class="cards-grid" id="reservationsContainer">
          <p style="color:var(--text-secondary)">Cargando reservas...</p>
        </div>

      </main>
    </div>

    <!-- Modal editar cantidad de entradas -->
    <div id="editReservationModal" class="modal-overlay" style="display:none">
      <div class="modal">
        <div class="modal-header">
          <h2 class="modal-title">Modificar reserva</h2>
          <button class="modal-close" id="closeEditModal">✕</button>
        </div>

        <form id="editReservationForm">
          <input type="hidden" id="editReservationId" />

          <div class="form-group">
            <label class="form-label">Cantidad de entradas</label>
            <input class="form-input" type="number" id="editTicketCount" min="1" max="10" required />
          </div>

          ${isAdmin() ? `
            <div class="form-group">
              <label class="form-label">Estado</label>
              <select class="form-select" id="editStatus">
                <option value="pending">Pendiente</option>
                <option value="confirmed">Confirmada</option>
                <option value="cancelled">Cancelada</option>
              </select>
            </div>
          ` : ""}

          <div style="display:flex; gap:0.75rem; justify-content:flex-end; margin-top:1rem">
            <button type="button" class="btn btn-ghost" id="cancelEditModal">Cancelar</button>
            <button type="submit" class="btn btn-primary">Guardar cambios</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ─── Lógica de la vista ──────────────────────────────────────
let allReservations = [];
let showsMap = {}; // mapa id → nombre de película para mostrar en cards

const loadReservations = async (user) => {
  const container = document.getElementById("reservationsContainer");

  try {
    // Cargamos reservas y funciones en paralelo
    const [reservations, shows] = await Promise.all([
      getReservations(user),
      getShows(),
    ]);

    allReservations = reservations;

    // Construimos un mapa showId → nombre de película
    showsMap = {};
    shows.forEach(s => { showsMap[s.id] = s.movie; });

    if (!reservations.length) {
      container.innerHTML = `
        <div class="empty-state">
          🎟️
          <p>${isAdmin() ? "No hay reservas registradas." : "Aún no tienes reservas."}</p>
        </div>
      `;
      return;
    }

    // Renderizamos las cards
    container.innerHTML = reservations
      .map(r => ReservationCard(r, showsMap[r.showId] || "—", true, isAdmin()))
      .join("");

    // Delegación de eventos
    container.addEventListener("click", async (e) => {
      const btn    = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const id     = parseInt(btn.dataset.id);

      if (action === "edit-reservation")    openEditModal(id);
      if (action === "cancel-reservation")  await handleCancel(id, user);
      if (action === "delete-reservation")  await handleDelete(id, user);
      if (action === "confirm-reservation") await handleConfirm(id, user);
    });

  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Error cargando reservas. ¿Está activo el backend?</p></div>`;
  }

  // ── Cerrar modal editar ──
  document.getElementById("closeEditModal")?.addEventListener("click",  closeEditModal);
  document.getElementById("cancelEditModal")?.addEventListener("click", closeEditModal);

  // ── Submit editar ──
  document.getElementById("editReservationForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await saveEdit(user);
  });
};

const openEditModal = (id) => {
  const reservation = allReservations.find(r => r.id === id);
  if (!reservation) return;

  document.getElementById("editReservationId").value = id;
  document.getElementById("editTicketCount").value   = reservation.ticketCount;

  // Si el select de estado existe (vista admin), lo precargamos
  const statusEl = document.getElementById("editStatus");
  if (statusEl) statusEl.value = reservation.status;

  document.getElementById("editReservationModal").style.display = "flex";
};

const closeEditModal = () => {
  document.getElementById("editReservationModal").style.display = "none";
};

const saveEdit = async (user) => {
  const id          = parseInt(document.getElementById("editReservationId").value);
  const ticketCount = parseInt(document.getElementById("editTicketCount").value);
  const statusEl    = document.getElementById("editStatus");

  const data = { ticketCount };
  if (statusEl) data.status = statusEl.value; // admin puede cambiar estado

  try {
    await updateReservation(id, data, user);
    showToast("Reserva actualizada.");
    closeEditModal();
    loadReservations(user);
  } catch (err) {
    showToast(err.message || "Error al actualizar.", "error");
  }
};

const handleCancel = async (id, user) => {
  if (!confirm("¿Cancelar esta reserva?")) return;
  try {
    await cancelReservation(id, user);
    showToast("Reserva cancelada.");
    loadReservations(user);
  } catch (err) {
    showToast(err.message || "Error al cancelar.", "error");
  }
};

const handleDelete = async (id, user) => {
  if (!confirm("¿Eliminar físicamente esta reserva? Esta acción no se puede deshacer.")) return;
  try {
    await deleteReservation(id, user);
    showToast("Reserva eliminada.");
    loadReservations(user);
  } catch (err) {
    showToast(err.message || "Error al eliminar.", "error");
  }
};

// El admin puede confirmar una reserva pendiente
const handleConfirm = async (id, user) => {
  try {
    await updateReservation(id, { status: "confirmed" }, user);
    showToast("Reserva confirmada. ✓");
    loadReservations(user);
  } catch (err) {
    showToast(err.message || "Error al confirmar.", "error");
  }
};
