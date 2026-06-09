import { http } from "@api/http";
import { updateAvailableSeats, getShowById } from "@services/show.service";

// Obtiene reservas según el rol del usuario
// Admin → todas; User → solo las suyas
export const getReservations = async (currentUser) => {
  if (!currentUser) throw new Error("No autenticado.");

  if (currentUser.role === "admin") {
    return await http.get("/reservations");
  }
  // El usuario normal solo ve sus propias reservas
  return await http.get(`/reservations?userId=${currentUser.id}`);
};

// Obtiene una reserva por ID
export const getReservationById = (id) => http.get(`/reservations/${id}`);

// Crea una reserva nueva aplicando las reglas de negocio
export const createReservation = async (data, currentUser) => {
  if (!currentUser) throw new Error("Debes iniciar sesión para reservar.");

  // Regla: la función debe existir y estar activa
  const show = await getShowById(data.showId);
  if (!show) throw new Error("La función no existe.");
  if (show.status === "cancelled") throw new Error("No se puede reservar en una función cancelada.");

  // Regla: no exceder los cupos disponibles
  if (data.ticketCount > show.availableSeats) {
    throw new Error(`Solo quedan ${show.availableSeats} cupos disponibles.`);
  }

  // Construimos la reserva con los datos obligatorios
  const newReservation = {
    userId:          currentUser.id,
    showId:          data.showId,
    ticketCount:     data.ticketCount,
    reservationDate: new Date().toISOString().split("T")[0],
    status:          "pending", // Estado inicial siempre pendiente
  };

  const created = await http.post("/reservations", newReservation);

  // Actualizamos los cupos disponibles de la función (restamos entradas)
  await updateAvailableSeats(data.showId, -data.ticketCount);

  return created;
};

// Actualiza campos de una reserva con validación de permisos
export const updateReservation = async (id, updateData, currentUser) => {
  if (!currentUser) throw new Error("No autenticado.");

  const reservation = await getReservationById(id);
  if (!reservation) throw new Error("Reserva no encontrada.");

  // Regla: las reservas canceladas no se pueden modificar
  if (reservation.status === "cancelled") {
    throw new Error("Las reservas canceladas no se pueden modificar.");
  }

  // Regla: el usuario solo puede editar sus propias reservas
  if (currentUser.role !== "admin" && reservation.userId !== currentUser.id) {
    throw new Error("No tienes permiso para modificar esta reserva.");
  }

  return await http.patch(`/reservations/${id}`, updateData);
};

// Cancela una reserva y devuelve los cupos a la función
export const cancelReservation = async (id, currentUser) => {
  const reservation = await getReservationById(id);
  if (!reservation) throw new Error("Reserva no encontrada.");

  // Usamos updateReservation para reutilizar las validaciones de permisos
  await updateReservation(id, { status: "cancelled" }, currentUser);

  // Devolvemos los asientos cancelados a la función
  await updateAvailableSeats(reservation.showId, reservation.ticketCount);
};

// Elimina físicamente una reserva (solo admin)
export const deleteReservation = async (id, currentUser) => {
  if (!currentUser || currentUser.role !== "admin") {
    throw new Error("Solo los administradores pueden eliminar reservas.");
  }
  return await http.delete(`/reservations/${id}`);
};
