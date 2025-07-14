// Importa los módulos necesarios para el enrutamiento y la autenticación
import { auth } from './auth.js';
import {
  showLogin,             
  showRegister,          
  showDashboard,          
  showEvents,             
  showCreateEvent,        
  showEditEvent,         
  showEventDetails,      
  showVenues,            
  showCreateVenue,       
  showEditVenue,         
  renderNotFound         
} from './views.js';

// Define las rutas de tu Single Page Application (SPA)
// Cada clave es un hash de URL y su valor es la función de vista correspondiente
const routes = {
  '#/login': showLogin,
  '#/register': showRegister,
  '#/dashboard': showDashboard,
  '#/dashboard/events': showEvents,
  '#/dashboard/events/create': showCreateEvent,
  '#/dashboard/venues': showVenues, // Nueva ruta para gestionar lugares
  '#/dashboard/venues/create': showCreateVenue // Nueva ruta para crear lugar
  // Las rutas dinámicas como '#/dashboard/events/edit/:id' y '#/dashboard/events/:id' se manejan con lógica adicional
};

/**
 * Función principal de enrutamiento.
 * Se encarga de determinar la vista a mostrar basándose en el hash de la URL.
 * También implementa la protección de rutas.
 */
export function router() {
  const path = location.hash || '#/login';
  const user = auth.getUser();

  // Protección de rutas: Redirige a login si el usuario no está autenticado y intenta acceder a una ruta de dashboard
  if (path.startsWith('#/dashboard') && !auth.isAuthenticated()) {
    location.hash = '#/login';
    return;
  }

  // Protección de rutas: Evita que usuarios logueados accedan a las páginas de login o registro
  if ((path === '#/login' || path === '#/register') && auth.isAuthenticated()) {
    location.hash = '#/dashboard';
    return;
  }

  // Manejo de rutas dinámicas: Ruta para editar un evento
  if (path.startsWith('#/dashboard/events/edit/')) {
    showEditEvent();
    return;
  }

  // Manejo de rutas dinámicas: Ruta para ver detalles de un evento
  if (path.match(/^#\/dashboard\/events\/\d+$/)) { // Expresión regular para /events/ID
    showEventDetails();
    return;
  }

  // Manejo de rutas dinámicas: Ruta para editar un lugar
  if (path.startsWith('#/dashboard/venues/edit/')) {
    showEditVenue();
    return;
  }


  // Muestra la vista correspondiente a la ruta actual
  const viewFunction = routes[path];
  if (viewFunction) {
    viewFunction();
  } else {
    // Si la ruta no se encuentra, muestra la página 404
    renderNotFound();
  }
}