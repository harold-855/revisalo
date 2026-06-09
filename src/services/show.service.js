import { http } from "@api/http";

// Obtiene todas las funciones
export const getShows = () => http.get("/shows");

// Obtiene una función por ID
export const getShowById = (id) => http.get(`/shows/${id}`);

// Crea una nueva función (solo admin)
export const createShow = (data) => http.post("/shows", data);

// Actualiza una función completa (solo admin)
export const updateShow = (id, data) => http.put(`/shows/${id}`, data);

// Actualiza campos específicos de una función (solo admin)
export const patchShow = (id, data) => http.patch(`/shows/${id}`, data);

// Elimina una función (solo admin)
export const deleteShow = (id) => http.delete(`/shows/${id}`);

// Actualiza los cupos disponibles al crear/cancelar una reserva
export const updateAvailableSeats = async (showId, delta) => {
  // delta positivo = devolver asientos, negativo = restar
  const show = await getShowById(showId);
  const newSeats = show.availableSeats + delta;
  return http.patch(`/shows/${showId}`, { availableSeats: newSeats });
};
