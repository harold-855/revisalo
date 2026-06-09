import { formatDate } from "@/utils";

// Renderiza la tarjeta de una función de cine
// showReserveBtn: muestra el botón "Reservar" (false en vista admin)
export default function ShowCard(show, showReserveBtn = true) {
  const { id, movie, room, date, hour, availableSeats, totalCapacity, status } = show;

  const isCancelled = status === "cancelled";
  const occupancyPct = Math.round(((totalCapacity - availableSeats) / totalCapacity) * 100);

  return `
    <article class="card" data-show-id="${id}">

      <!-- Encabezado con película y estado -->
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.75rem">
        <h3 style="font-size:1rem; font-weight:700; color:var(--text-primary)">${movie}</h3>
        <span class="badge ${isCancelled ? "badge-cancelled" : "badge-active"}">
          ${isCancelled ? "Cancelada" : "Activa"}
        </span>
      </div>

      <!-- Detalles de la función -->
      <div style="display:flex; flex-direction:column; gap:0.35rem; font-size:0.85rem; color:var(--text-secondary); margin-bottom:1rem">
        <span>📍 ${room}</span>
        <span>📅 ${formatDate(date)} — ${hour}</span>
        <span>🎟️ ${availableSeats} / ${totalCapacity} cupos disponibles</span>
      </div>

      <!-- Barra de ocupación -->
      <div style="height:4px; background:var(--border); border-radius:4px; margin-bottom:1rem; overflow:hidden">
        <div style="height:100%; width:${occupancyPct}%; background:var(--accent); border-radius:4px; transition:width 0.3s"></div>
      </div>

      <!-- Botones de acción -->
      <div style="display:flex; gap:0.5rem; flex-wrap:wrap">

        ${showReserveBtn && !isCancelled ? `
          <button class="btn btn-success btn-sm" data-action="reserve" data-id="${id}">
            + Reservar
          </button>
        ` : ""}

        <!-- Botones de admin (se muestran cuando el padre los necesita) -->
        <button class="btn btn-ghost btn-sm admin-only" data-action="edit-show" data-id="${id}" style="display:none">
          ✏️ Editar
        </button>

        <button class="btn btn-danger btn-sm admin-only" data-action="delete-show" data-id="${id}" style="display:none">
          🗑️ Eliminar
        </button>

      </div>
    </article>
  `;
}
