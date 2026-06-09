// ─── Sesión ───────────────────────────────────────────────
// Guarda el objeto usuario en localStorage
export const saveSession = (user) => {
  localStorage.setItem("user", JSON.stringify(user));
};

// Devuelve el usuario guardado o null si no hay sesión
export const getSession = () => {
  try {
    return JSON.parse(localStorage.getItem("user"));
  } catch {
    return null;
  }
};

// Elimina la sesión del storage
export const removeSession = () => {
  localStorage.removeItem("user");
};

// Retorna true si hay un usuario en sesión
export const isAuthenticated = () => !!getSession();

// Retorna true si el usuario en sesión es admin
export const isAdmin = () => getSession()?.role === "admin";

// ─── Dark Mode ────────────────────────────────────────────
// Aplica o quita la clase "dark" en el <html>
export const toggleDarkMode = () => {
  const html = document.documentElement;
  const isDark = html.classList.toggle("dark");
  // Persiste la preferencia para mantenerla al recargar
  localStorage.setItem("darkMode", isDark ? "1" : "0");
};

// Carga la preferencia de dark mode guardada
export const loadDarkMode = () => {
  if (localStorage.getItem("darkMode") === "1") {
    document.documentElement.classList.add("dark");
  }
};

// ─── Toast notifications ──────────────────────────────────
// Muestra un mensaje flotante (success | error | info)
export const showToast = (message, type = "success") => {
  // Crea el contenedor si no existe
  let container = document.querySelector(".toast-container");
  if (!container) {
    container = document.createElement("div");
    container.className = "toast-container";
    document.body.appendChild(container);
  }

  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  // Se elimina automáticamente después de 3s
  setTimeout(() => toast.remove(), 3000);
};

// ─── Formato de fecha ─────────────────────────────────────
// Convierte "2026-06-15" → "15 jun 2026"
export const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const [y, m, d] = dateStr.split("-");
  const months = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  return `${d} ${months[+m - 1]} ${y}`;
};
