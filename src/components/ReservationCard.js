import { formatDate } from "@/utils";

// Renderiza una tarjeta de reserva
// showActions: muestra botones de editar/cancelar
// isAdmin: muestra además el botón eliminar
export default function ReservationCard(reservation, showName = "—", showActions = true, isAdminView = false) {
  const { id, ticketCount, reservationDate, status, userId } = reservation;

  // Mapeamos status a clase CSS
  const badgeClass = {
    pending:   "badge-pending",
    confirmed: "badge-confirmed",
    cancelled: "badge-cancelled",
  }[status] || "badge-pending";

  const statusLabel = {
    pending:   "Pendiente",
    confirmed: "Confirmada",
    cancelled: "Cancelada",
  }[status] || status;

  const canEdit = status !== "cancelled";

  return `
    <article class="card" data-reservation-id="${id}">

      <!-- Encabezado -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.75rem">
        <h3 style="font-size:0.95rem; font-weight:700; color:var(--text-primary)">
          🎬 ${showName}
        </h3>
        <span class="badge ${badgeClass}">${statusLabel}</span>
      </div>

      <!-- Detalles -->
      <div style="display:flex; flex-direction:column; gap:0.3rem; font-size:0.82rem; color:var(--text-secondary); margin-bottom:1rem">
        <span>🎟️ ${ticketCount} entrada${ticketCount > 1 ? "s" : ""}</span>
        <span>📅 Reservado el ${formatDate(reservationDate)}</span>
        ${isAdminView ? `<span>👤 Usuario ID: ${userId}</span>` : ""}
      </div>

      <!-- Acciones -->
      ${showActions ? `
        <div style="display:flex; gap:0.5rem; flex-wrap:wrap">

          ${canEdit ? `
            <button class="btn btn-ghost btn-sm" data-action="edit-reservation" data-id="${id}">
              ✏️ Modificar
            </button>
            <button class="btn btn-danger btn-sm" data-action="cancel-reservation" data-id="${id}">
              ✕ Cancelar
            </button>
          ` : ""}

          ${isAdminView ? `
            <button class="btn btn-danger btn-sm" data-action="delete-reservation" data-id="${id}">
              🗑️ Eliminar
            </button>
            ${status === "pending" ? `
              <button class="btn btn-success btn-sm" data-action="confirm-reservation" data-id="${id}">
                ✓ Confirmar
              </button>
            ` : ""}
          ` : ""}

        </div>
      ` : ""}

    </article>
  `;
}
