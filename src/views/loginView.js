import { login } from "@services/auth.service"; // ✅ path correcto
import { navigateTo } from "@/router/router";    // ✅ path correcto

// Renderiza la pantalla de inicio de sesión
export default function loginView() {

  // setTimeout(0) permite que el HTML esté en el DOM antes de adjuntar eventos
  setTimeout(() => {
    const form         = document.getElementById("loginForm");
    const errorDiv     = document.getElementById("loginError");
    const submitBtn    = document.getElementById("loginBtn");

    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      // Leemos los campos del formulario
      const email    = form.email.value.trim();
      const password = form.password.value.trim();

      // Estado de carga
      submitBtn.disabled     = true;
      submitBtn.innerHTML    = `<span class="spinner"></span> Ingresando...`;
      errorDiv.classList.add("hidden");
      errorDiv.textContent   = "";

      try {
        const user = await login(email, password);

        // Redirige según el rol del usuario autenticado
        navigateTo(user.role === "admin" ? "/home" : "/home");

      } catch (err) {
        // Mostramos el mensaje de error debajo del formulario
        errorDiv.textContent = err.message || "Error de conexión. Verifica que el servidor esté activo.";
        errorDiv.classList.remove("hidden");
      } finally {
        // Restauramos el botón siempre
        submitBtn.disabled  = false;
        submitBtn.innerHTML = "Ingresar";
      }
    });
  }, 0);

  // Template de la vista
  return `
    <div class="login-page">
      <div class="login-card">

        <!-- Marca -->
        <div class="login-brand">
          <h1>CineMax</h1>
          <p>Sistema de gestión de funciones y reservas</p>
        </div>

        <!-- Mensaje de error de autenticación -->
        <div id="loginError" class="hidden" style="
          background: var(--status-cancelled-bg);
          color: var(--status-cancelled-text);
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-size: 0.85rem;
          margin-bottom: 1rem;
          text-align: center;
        "></div>

        <!-- Formulario -->
        <form id="loginForm">

          <div class="form-group">
            <label class="form-label" for="email">Correo electrónico</label>
            <input
              class="form-input"
              type="email"
              id="email"
              name="email"
              placeholder="admin@cinemax.com"
              required
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="password">Contraseña</label>
            <input
              class="form-input"
              type="password"
              id="password"
              name="password"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            id="loginBtn"
            class="btn btn-primary"
            style="width:100%; justify-content:center; padding:0.75rem; font-size:1rem; margin-top:0.5rem"
          >
            Ingresar
          </button>

        </form>

        <!-- Usuarios de prueba -->
        <div style="margin-top:1.5rem; padding-top:1.5rem; border-top:1px solid var(--border); font-size:0.8rem; color:var(--text-secondary)">
          <p style="font-weight:600; margin-bottom:0.5rem">Usuarios de prueba:</p>
          <p>👑 admin@cinemax.com / Admin123</p>
          <p>👤 carlos@cinemax.com / User123</p>
          <p>👤 laura@cinemax.com / User123</p>
        </div>

      </div>
    </div>
  `;
}
