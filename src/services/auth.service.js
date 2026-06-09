import { http } from "@api/http";
import { saveSession, removeSession } from "@/utils";

// Valida credenciales contra json-server y guarda la sesión
export const login = async (email, password) => {
  // Filtramos por email y password directamente en la query
  const users = await http.get(`/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);

  if (!users || users.length === 0) {
    throw new Error("Correo o contraseña incorrectos.");
  }

  const user = users[0];

  // Guardamos solo los datos necesarios (nunca la contraseña)
  saveSession({
    id:    user.id,
    name:  user.name,
    email: user.email,
    role:  user.role,
  });

  return user;
};

// Cierra la sesión limpiando todo el storage
export const logout = () => {
  removeSession();
};
