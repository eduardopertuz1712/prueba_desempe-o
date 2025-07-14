import { api } from './api.js';

// Función para hashear la contraseña usando SHA-256
async function hashPassword(password) {
  const textEncoder = new TextEncoder();
  const data = textEncoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashedPassword = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashedPassword;
}

export const auth = {
  /**
   * Intenta iniciar sesión con las credenciales proporcionadas.
   * @param {string} email - El email del usuario.
   * @param {string} pass - La contraseña del usuario.
   * @throws {Error} Si las credenciales son inválidas o hay un error en la API.
   */
  login: async (email, pass) => {
    try {
      const users = await api.get(`/users?email=${email}`);
      if (users.length === 0) {
        throw new Error('Credenciales inválidas');
      }
      const user = users[0];

      const hashedPasswordInput = await hashPassword(pass);

      if (user.password !== hashedPasswordInput) {
        throw new Error('Credenciales inválidas');
      }

      localStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error en el login:', error);
      throw error;
    }
  },

  /**
   * Registra un nuevo usuario en la aplicación.
   * Asigna el rol 'attendee' por defecto.
   * @param {string} name - El nombre del nuevo usuario registrado.
   * @param {string} email - El email del nuevo usuario (debe ser único).
   * @param {string} pass - La contraseña del nuevo usuario.
   * @returns {Promise<void>} Una promesa que se resuelve cuando el usuario es registrado.
   * @throws {Error} Si el email ya se registro o hay un error en la API.
   */
  register: async (name, email, pass) => {
    try {
      const existingUser = await api.get(`/users?email=${email}`);
      if (existingUser.length > 0) {
        throw new Error('El email ya está registrado');
      }

      const hashedPassword = await hashPassword(pass);

      // Fetch all users to determine the next available ID
      const allUsers = await api.get('/users');
      // Calculate the next ID. If there are no users, start from 1, otherwise max ID + 1
      const nextId = allUsers.length > 0 ? Math.max(...allUsers.map(u => u.id)) + 1 : 1;

      // Rol por defecto para nuevos registros ahora es 'attendee'
      const newUser = { id: nextId, name, email, password: hashedPassword, role: 'attendee' }; // Assign numeric ID here
      await api.post('/users', newUser);
      localStorage.setItem('user', JSON.stringify(newUser));
    } catch (error) {
      console.error('Error en el registro:', error);
      throw error;
    }
  },

  /**
   * Cierra la sesión del usuario actual.
   * Elimina el usuario de localStorage y redirige a la página de login.
   */
  logout: () => {
    localStorage.removeItem('user');
    location.hash = '#/login';
  },

  /**
   * Verifica si hay un usuario autenticado.
   * @returns {boolean} True si hay un usuario guardado en localStorage, false en caso contrario.
   */
  isAuthenticated: () => {
    return !!localStorage.getItem('user');
  },

  /**
   * Devuelve el objeto del usuario autenticado.
   * @returns {object|null} El objeto del usuario si está logueado, o null.
   */
  getUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }
};