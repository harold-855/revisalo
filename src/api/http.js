// URL base del json-server
const API_URL = "http://localhost:3001";

// Función interna que ejecuta el fetch y maneja errores HTTP
const request = async (endpoint, options = {}) => {
  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });

    // Si el status no es 2xx, lanzamos error con el código
    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}: ${response.statusText}`);
    }

    // DELETE devuelve 200 con cuerpo vacío en algunas versiones
    const text = await response.text();
    return text ? JSON.parse(text) : null;

  } catch (error) {
    console.error(`[http] ${options.method || "GET"} ${endpoint}`, error);
    throw error;
  }
};

// Métodos públicos del cliente HTTP
export const http = {
  get:    (endpoint)       => request(endpoint),
  post:   (endpoint, data) => request(endpoint, { method: "POST",   body: JSON.stringify(data) }),
  put:    (endpoint, data) => request(endpoint, { method: "PUT",    body: JSON.stringify(data) }),
  patch:  (endpoint, data) => request(endpoint, { method: "PATCH",  body: JSON.stringify(data) }),
  delete: (endpoint)       => request(endpoint, { method: "DELETE" }),
};
