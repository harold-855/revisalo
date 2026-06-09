import Sidebar, { initSidebar } from "@components/Sidebar";
import ShowCard from "@components/ShowCard";
import { getSession, isAdmin, showToast, formatDate } from "@/utils";
import { getShows, createShow, updateShow, deleteShow, patchShow } from "@services/show.service";
import { createReservation } from "@services/reservation.service";

// Vista de cartelera: admin ve botones de CRUD, user ve botón de reservar
export default function showsView() {
  const user = getSession();

  setTimeout(() => {
    initSidebar();
    loadShows(user);
  }, 0);

  return `
    <div class="app-layout">

      ${Sidebar("shows")}

      <main class="main-content">

        <div class="page-header">
          <div>
            <h1 class="page-title">🎬 Cartelera</h1>
            <p class="page-subtitle">Funciones disponibles en CineMax</p>
          </div>

          <!-- Botón crear función solo visible para admin -->
          ${isAdmin() ? `
            <button class="btn btn-primary" id="btnCreateShow">
              + Nueva función
            </button>
          ` : ""}
        </div>

        <!-- Grid de funciones (se llena dinámicamente) -->
        <div class="cards-grid" id="showsContainer">
          <p style="color:var(--text-secondary)">Cargando funciones...</p>
        </div>

      </main>
    </div>

    <!-- Modal para crear/editar función (oculto por defecto) -->
    <div id="showModal" class="modal-overlay" style="display:none">
      <div class="modal">
        <div class="modal-header">
          <h2 class="modal-title" id="showModalTitle">Nueva función</h2>
          <button class="modal-close" id="closeShowModal">✕</button>
        </div>

        <form id="showForm">
          <input type="hidden" id="showId" />

          <div class="form-group">
            <label class="form-label">Película</label>
            <input class="form-input" type="text" id="showMovie" required placeholder="Ej: Dune: Parte Dos" />
          </div>

          <div class="form-group">
            <label class="form-label">Sala</label>
            <input class="form-input" type="text" id="showRoom" required placeholder="Ej: Sala IMAX 1" />
          </div>

          <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem">
            <div class="form-group">
              <label class="form-label">Fecha</label>
              <input class="form-input" type="date" id="showDate" required />
            </div>
            <div class="form-group">
              <label class="form-label">Hora</label>
              <input class="form-input" type="time" id="showHour" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Capacidad total</label>
            <input class="form-input" type="number" id="showCapacity" min="1" required placeholder="Ej: 100" />
          </div>

          <div class="form-group">
            <label class="form-label">Estado</label>
            <select class="form-select" id="showStatus">
              <option value="active">Activa</option>
              <option value="cancelled">Cancelada</option>
            </select>
          </div>

          <div style="display:flex; gap:0.75rem; justify-content:flex-end; margin-top:1rem">
            <button type="button" class="btn btn-ghost" id="cancelShowModal">Cancelar</button>
            <button type="submit" class="btn btn-primary">Guardar</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal para reservar entradas -->
    <div id="reserveModal" class="modal-overlay" style="display:none">
      <div class="modal">
        <div class="modal-header">
          <h2 class="modal-title" id="reserveModalTitle">Reservar entradas</h2>
          <button class="modal-close" id="closeReserveModal">✕</button>
        </div>

        <form id="reserveForm">
          <input type="hidden" id="reserveShowId" />

          <div class="form-group">
            <label class="form-label">Cantidad de entradas</label>
            <input class="form-input" type="number" id="reserveTickets" min="1" max="10" value="1" required />
            <span class="form-error" id="reserveError" style="display:none"></span>
          </div>

          <div style="display:flex; gap:0.75rem; justify-content:flex-end; margin-top:1rem">
            <button type="button" class="btn btn-ghost" id="cancelReserveModal">Cancelar</button>
            <button type="submit" class="btn btn-success">Confirmar reserva</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ─── Lógica de la vista ──────────────────────────────────────
let allShows = []; // cache local de funciones

const loadShows = async (user) => {
  const container = document.getElementById("showsContainer");

  try {
    allShows = await getShows();

    if (!allShows.length) {
      container.innerHTML = `<div class="empty-state">🎬<p>No hay funciones disponibles.</p></div>`;
      return;
    }

    // Renderizamos cada función (admin puede editar/eliminar)
    container.innerHTML = allShows.map(show => ShowCard(show, user.role !== "admin")).join("");

    // Mostramos los botones de admin sobre las cards
    if (isAdmin()) {
      document.querySelectorAll(".admin-only").forEach(btn => btn.style.display = "inline-flex");
    }

    // Delegación de eventos en el contenedor
    container.addEventListener("click", (e) => {
      const btn    = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;
      const id     = parseInt(btn.dataset.id);

      if (action === "reserve")     openReserveModal(id);
      if (action === "edit-show")   openEditModal(id);
      if (action === "delete-show") confirmDeleteShow(id, user);
    });

  } catch (err) {
    container.innerHTML = `<div class="empty-state"><p>Error cargando funciones. ¿Está activo el backend?</p></div>`;
  }

  // ── Botón crear función (admin) ──
  document.getElementById("btnCreateShow")?.addEventListener("click", openCreateModal);

  // ── Cerrar modales ──
  document.getElementById("closeShowModal")?.addEventListener("click",   closeShowModal);
  document.getElementById("cancelShowModal")?.addEventListener("click",  closeShowModal);
  document.getElementById("closeReserveModal")?.addEventListener("click", closeReserveModal);
  document.getElementById("cancelReserveModal")?.addEventListener("click", closeReserveModal);

  // ── Submit: guardar función ──
  document.getElementById("showForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await saveShow(user);
  });

  // ── Submit: crear reserva ──
  document.getElementById("reserveForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await submitReservation(user);
  });
};

// Abre el modal en modo "crear"
const openCreateModal = () => {
  document.getElementById("showModalTitle").textContent = "Nueva función";
  document.getElementById("showForm").reset();
  document.getElementById("showId").value = "";
  document.getElementById("showModal").style.display = "flex";
};

// Abre el modal en modo "editar" con datos precargados
const openEditModal = (id) => {
  const show = allShows.find(s => s.id === id);
  if (!show) return;

  document.getElementById("showModalTitle").textContent = "Editar función";
  document.getElementById("showId").value       = show.id;
  document.getElementById("showMovie").value    = show.movie;
  document.getElementById("showRoom").value     = show.room;
  document.getElementById("showDate").value     = show.date;
  document.getElementById("showHour").value     = show.hour;
  document.getElementById("showCapacity").value = show.totalCapacity;
  document.getElementById("showStatus").value   = show.status;
  document.getElementById("showModal").style.display = "flex";
};

const closeShowModal = () => {
  document.getElementById("showModal").style.display = "none";
};

// Guarda (crea o edita) una función
const saveShow = async (user) => {
  const id       = document.getElementById("showId").value;
  const capacity = parseInt(document.getElementById("showCapacity").value);

  const data = {
    movie:          document.getElementById("showMovie").value.trim(),
    room:           document.getElementById("showRoom").value.trim(),
    date:           document.getElementById("showDate").value,
    hour:           document.getElementById("showHour").value,
    totalCapacity:  capacity,
    availableSeats: capacity, // al crear, todos los asientos disponibles
    status:         document.getElementById("showStatus").value,
  };

  try {
    if (id) {
      // Modo edición: conservamos availableSeats actuales
      const existing = allShows.find(s => s.id === parseInt(id));
      data.availableSeats = existing?.availableSeats ?? capacity;
      await updateShow(parseInt(id), data);
      showToast("Función actualizada correctamente.");
    } else {
      await createShow(data);
      showToast("Función creada correctamente.");
    }

    closeShowModal();
    loadShows(user); // Recarga la lista
  } catch (err) {
    showToast(err.message || "Error al guardar la función.", "error");
  }
};

// Confirma y elimina una función
const confirmDeleteShow = async (id, user) => {
  if (!confirm("¿Seguro que deseas eliminar esta función?")) return;

  try {
    await deleteShow(id);
    showToast("Función eliminada.");
    loadShows(user);
  } catch (err) {
    showToast("Error al eliminar la función.", "error");
  }
};

// Abre el modal de reserva para una función
const openReserveModal = (showId) => {
  const show = allShows.find(s => s.id === showId);
  document.getElementById("reserveModalTitle").textContent = `Reservar — ${show?.movie}`;
  document.getElementById("reserveShowId").value           = showId;
  document.getElementById("reserveTickets").max            = show?.availableSeats || 1;
  document.getElementById("reserveError").style.display   = "none";
  document.getElementById("reserveModal").style.display   = "flex";
};

const closeReserveModal = () => {
  document.getElementById("reserveModal").style.display = "none";
};

// Envía la reserva al servicio
const submitReservation = async (user) => {
  const showId      = parseInt(document.getElementById("reserveShowId").value);
  const ticketCount = parseInt(document.getElementById("reserveTickets").value);
  const errorEl     = document.getElementById("reserveError");

  try {
    await createReservation({ showId, ticketCount }, user);
    closeReserveModal();
    showToast("¡Reserva creada exitosamente! 🎟️");
    loadShows(user); // Recarga para actualizar cupos
  } catch (err) {
    errorEl.textContent      = err.message;
    errorEl.style.display    = "block";
  }
};
