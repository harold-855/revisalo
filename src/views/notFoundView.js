import { navigateTo } from "@/router/router";

// Vista 404 — ruta no encontrada
export default function notFoundView() {
  setTimeout(() => {
    document.getElementById("goHome")?.addEventListener("click", () => navigateTo("/home"));
  }, 0);

  return `
    <div style="
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      background: var(--bg-primary);
      color: var(--text-primary);
      text-align: center;
      padding: 2rem;
    ">
      <span style="font-size:4rem">🎬</span>
      <h1 style="font-family:var(--font-display); font-size:3rem; font-weight:800; color:var(--accent)">404</h1>
      <p style="color:var(--text-secondary)">Esta función no existe en nuestra cartelera.</p>
      <button class="btn btn-primary" id="goHome">Volver al inicio</button>
    </div>
  `;
}
