import { api } from './api.js';
import { auth } from './auth.js';
import { router } from './router.js';

const appContainer = document.getElementById('app');

function navigateTo(hash) {
  location.hash = hash;
  router();
}

/**
 * Muestra un mensaje temporal en un elemento específico.
 * @param {HTMLElement} messageElement - El elemento donde mostrar el mensaje.
 * @param {string} message - El texto del mensaje.
 * @param {string} type - El tipo de mensaje ('success' o 'alert').
 */
function showMessage(messageElement, message, type) {
  messageElement.textContent = message;
  messageElement.className = `message ${type}`;
  messageElement.style.display = 'block';
}

/**
 * Oculta un mensaje temporal en un elemento específico.
 * @param {HTMLElement} messageElement - El elemento del mensaje a ocultar.
 */
function hideMessage(messageElement) {
  messageElement.style.display = 'none';
}


/**
 * Valida un campo de entrada, eliminando espacios en blanco al inicio y al final.
 * Muestra un mensaje de error si el campo queda vacío después de recortar.
 * @param {HTMLInputElement|HTMLTextAreaElement} inputElement - El elemento de entrada a validar.
 * @param {HTMLElement} messageElement - El elemento donde mostrar el mensaje de error.
 * @param {string} fieldName - El nombre del campo para el mensaje de error.
 * @returns {boolean} True si el campo es válido (no vacío después de recortar), false en caso contrario.
 */
function validateInput(inputElement, messageElement, fieldName) {
  inputElement.value = inputElement.value.trim();
  if (inputElement.value === '') {
    showMessage(messageElement, `El campo "${fieldName}" no puede estar vacío o contener solo espacios.`, 'alert');
    return false;
  }
  return true;
}

/**
 * Muestra un mensaje de página no encontrada.
 */
export function renderNotFound() {
  appContainer.innerHTML = `
    <div class="container card">
      <h2>Página no encontrada</h2>
      <p>Lo sentimos, la página que buscas no existe.</p>
      <button id="dashboard-btn-notfound">Ir al Dashboard</button>
    </div>
  `;
  document.getElementById('dashboard-btn-notfound').onclick = () => navigateTo('#/dashboard');
}

/**
 * Muestra la vista de login.
 * Permite al usuario iniciar sesión con sus credenciales.
 */
export async function showLogin() {
  appContainer.innerHTML = `
    <div class="login-container">
      <div class="card">
        <h2>Iniciar Sesión</h2>
        <form id="login-form">
          <div class="input-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required>
          </div>
          <div class="input-group">
            <label for="password">Contraseña:</label>
            <input type="password" id="password" name="password" required>
          </div>
          <button type="submit">Entrar</button>
        </form>
        <p>¿No tienes cuenta? <a href="#/register">Regístrate aquí</a></p>
        <div id="login-message" class="message" style="display:none;"></div>
      </div>
    </div>
  `;

  const loginForm = document.getElementById('login-form');
  const loginMessage = document.getElementById('login-message');

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(loginMessage); // Ocultar mensaje previo
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      await auth.login(email, password);
      showMessage(loginMessage, 'Inicio de sesión exitoso. Redirigiendo...', 'success');
      navigateTo('#/dashboard');
    } catch (error) {
      showMessage(loginMessage, error.message, 'alert');
    }
  });
}

/**
 * Muestra la vista de registro.
 * Permite a nuevos usuarios crear una cuenta.
 */
export async function showRegister() {
  appContainer.innerHTML = `
    <div class="register-container">
      <div class="card">
        <h2>Registrarse</h2>
        <form id="register-form">
          <div class="input-group">
            <label for="name">Nombre:</label>
            <input type="text" id="name" name="name" required>
          </div>
          <div class="input-group">
            <label for="email">Email:</label>
            <input type="email" id="email" name="email" required>
          </div>
          <div class="input-group">
            <label for="password">Contraseña:</label>
            <input type="password" id="password" name="password" required>
          </div>
          <button type="submit">Registrar</button>
        </form>
        <p>¿Ya tienes cuenta? <a href="#/login">Inicia sesión aquí</a></p>
        <div id="register-message" class="message" style="display:none;"></div>
      </div>
    </div>
  `;

  const registerForm = document.getElementById('register-form');
  const registerMessage = document.getElementById('register-message');

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(registerMessage); // Ocultar mensaje previo
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
      await auth.register(name, email, password);
      showMessage(registerMessage, 'Registro exitoso. Redirigiendo a login...', 'success');
      navigateTo('#/login');
    } catch (error) {
      showMessage(registerMessage, error.message, 'alert');
    }
  });
}

/**
 * Muestra el dashboard principal, con opciones según el rol del usuario.
 */
export function showDashboard() {
  const user = auth.getUser();
  if (!user) {
    navigateTo('#/login'); // Redirigir si no hay usuario autenticado
    return;
  }

  let dashboardContent = `
    <div class="dashboard-container">
      <div class="card">
        <h2>Bienvenido, ${user.name} (${user.role})</h2>
        <nav class="dashboard-nav">
          <ul>
            <li><button id="nav-events-btn">Ver Eventos</button></li>
  `;

  if (user.role === 'organizer') {
    dashboardContent += `
            <li><button id="nav-create-event-btn">Crear Nuevo Evento</button></li>
            <li><button id="nav-venues-btn">Administrar Lugares</button></li>
            <li><button id="nav-create-venue-btn">Crear Nuevo Lugar</button></li>
    `;
  }

  dashboardContent += `
            <li><button id="logout-btn" class="logout-button">Cerrar Sesión</button></li>
          </ul>
        </nav>
      </div>
    </div>
  `;

  appContainer.innerHTML = dashboardContent;

  document.getElementById('nav-events-btn').onclick = () => navigateTo('#/dashboard/events');
  if (user.role === 'organizer') {
    document.getElementById('nav-create-event-btn').onclick = () => navigateTo('#/dashboard/events/create');
    document.getElementById('nav-venues-btn').onclick = () => navigateTo('#/dashboard/venues');
    document.getElementById('nav-create-venue-btn').onclick = () => navigateTo('#/dashboard/venues/create');
  }
  document.getElementById('logout-btn').onclick = () => {
    auth.logout();
    navigateTo('#/login');
  };
}

/**
 * Muestra la lista de eventos.
 * Permite a organizadores crear, editar y eliminar eventos,
 * y a asistentes ver detalles y registrarse.
 */
export async function showEvents() {
  const user = auth.getUser();
  if (!user) {
    navigateTo('#/login');
    return;
  }

  let eventsContent = `
    <div class="container card">
      <h2>Eventos Disponibles</h2>
      <div id="events-list"></div>
      <button id="back-to-dashboard-btn" class="back-button">Volver al Dashboard</button>
      <div id="events-message" class="message" style="display:none;"></div>
    </div>
  `;
  appContainer.innerHTML = eventsContent;

  const eventsList = document.getElementById('events-list');
  const eventsMessage = document.getElementById('events-message');

  try {
    const events = await api.get('/events');
    const venues = await api.get('/venues'); // Obtener lugares para mostrar el nombre

    if (events.length === 0) {
      eventsList.innerHTML = '<p>No hay eventos disponibles. ¡Crea uno!</p>';
      return document.getElementById('back-to-dashboard-btn').onclick = () => navigateTo('#/dashboard');;
    };

    eventsList.innerHTML = `
      <ul class="item-list">
        ${events.map(event => {
      const venue = venues.find(v => v.id === event.venueId);
      const venueName = venue ? venue.name : 'Desconocido';
      return `
            <li>
              <h3>${event.title}</h3>
              <p><strong>Descripción:</strong> ${event.description}</p>
              <p><strong>Fecha:</strong> ${event.date} <strong>Hora:</strong> ${event.time}</p>
              <p><strong>Lugar:</strong> ${venueName}</p>
              <p><strong>Capacidad:</strong> ${event.capacity}</p>
              <p><strong>Inscritos:</strong> ${event.attendees ? event.attendees.length : 0}</p>
              <div class="item-actions">
                <button class="view-details-btn" data-id="${event.id}">Ver Detalles</button>
                ${user.role === 'organizer' ? `
                  <button class="edit-event-btn" data-id="${event.id}">Editar</button>
                  <button class="delete-event-btn" data-id="${event.id}">Eliminar</button>
                ` : ''}
              </div>
            </li>
          `;
    }).join('')}
      </ul>
    `;

    document.getElementById('back-to-dashboard-btn').onclick = () => navigateTo('#/dashboard');

    document.querySelectorAll('.view-details-btn').forEach(button => {
      button.onclick = (e) => navigateTo(`#/dashboard/events/${e.target.dataset.id}`);
    });

    if (user.role === 'organizer') {
      document.querySelectorAll('.edit-event-btn').forEach(button => {
        button.onclick = (e) => navigateTo(`#/dashboard/events/edit/${e.target.dataset.id}`);
      });

      document.querySelectorAll('.delete-event-btn').forEach(button => {
        button.onclick = async (e) => {
          if (confirm('¿Estás seguro de que quieres eliminar este evento?')) {
            hideMessage(eventsMessage); // Ocultar mensaje previo
            try {
              await api.del('/events/' + e.target.dataset.id);
              showMessage(eventsMessage, 'Evento eliminado exitosamente!', 'success');
              showEvents(); // Recargar la lista de eventos
            } catch (err) {
              console.error('Error al eliminar el evento:', err);
              showMessage(eventsMessage, 'Hubo un error al eliminar el evento.', 'alert');
            }
          }
        };
      });
    }

  } catch (error) {
    console.error('Error al cargar eventos:', error);
    eventsList.innerHTML = '<p>Error al cargar los eventos.</p>';
    showMessage(eventsMessage, 'No se pudieron cargar los eventos. Inténtalo de nuevo más tarde.', 'alert');
  }
}

/**
 * Muestra el formulario para crear un nuevo evento.
 */
export async function showCreateEvent() {
  const user = auth.getUser();
  if (!user || user.role !== 'organizer') {
    navigateTo('#/dashboard');
    return;
  }

  let venues = [];
  try {
    venues = await api.get('/venues');
  } catch (error) {
    console.error('Error al cargar lugares:', error);
    // Puedes manejar el error mostrando un mensaje al usuario o impidiendo la creación del evento
  }

  appContainer.innerHTML = `
    <div class="container card">
      <h2>Crear Nuevo Evento</h2>
      <form id="create-event-form">
        <div class="input-group">
          <label for="title">Título:</label>
          <input type="text" id="title" name="title" required>
        </div>
        <div class="input-group">
          <label for="description">Descripción:</label>
          <textarea id="description" name="description" required></textarea>
        </div>
        <div class="input-group">
          <label for="date">Fecha:</label>
          <input type="date" id="date" name="date" required>
        </div>
        <div class="input-group">
          <label for="time">Hora:</label>
          <input type="time" id="time" name="time" required>
        </div>
        <div class="input-group">
          <label for="venueId">Lugar:</label>
          <select id="venueId" name="venueId" required>
            <option value="">Selecciona un lugar</option>
            ${venues.map(venue => `<option value="${venue.id}">${venue.name}</option>`).join('')}
          </select>
        </div>
        <div class="input-group">
          <label for="capacity">Capacidad:</label>
          <input type="number" id="capacity" name="capacity" min="1" required>
        </div>
        <button type="submit">Crear Evento</button>
      </form>
      <button id="cancel-create-event-btn" class="back-button">Cancelar</button>
      <div id="create-event-message" class="message" style="display:none;"></div>
    </div>
  `;

  const createEventForm = document.getElementById('create-event-form');
  const createEventMessage = document.getElementById('create-event-message');

  createEventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(createEventMessage); // Ocultar mensaje previo

    const titleInput = document.getElementById('title');
    const descriptionInput = document.getElementById('description');

    if (!validateInput(titleInput, createEventMessage, 'Título') ||
      !validateInput(descriptionInput, createEventMessage, 'Descripción')) {
      return; // Detener el envío si la validación falla
    }

    const newEvent = {
      title: titleInput.value,
      description: descriptionInput.value,
      date: document.getElementById('date').value,
      time: document.getElementById('time').value,
      venueId: parseInt(document.getElementById('venueId').value),
      capacity: parseInt(document.getElementById('capacity').value),
      attendees: [] // Inicializar asistentes como un array vacío
    };

    try {
      await api.post('/events', newEvent);
      showMessage(createEventMessage, 'Evento creado exitosamente!', 'success');
      navigateTo('#/dashboard/events');
    } catch (error) {
      console.error('Error al crear evento:', error);
      showMessage(createEventMessage, 'Hubo un error al crear el evento.', 'alert');
    }
  });

  document.getElementById('cancel-create-event-btn').onclick = () => navigateTo('#/dashboard');
}

/**
 * Muestra el formulario para editar un evento existente.
 */
export async function showEditEvent() {
  const user = auth.getUser();
  if (!user || user.role !== 'organizer') {
    navigateTo('#/dashboard');
    return;
  }

  const eventId = location.hash.split('/').pop();
  let event = null;
  let venues = [];

  try {
    event = await api.get(`/events/${eventId}`);
    venues = await api.get('/venues');
  } catch (error) {
    console.error('Error al cargar datos del evento o lugares:', error);
    appContainer.innerHTML = `<p>Error al cargar el evento o los lugares. ${error.message}</p>`;
    return;
  }

  if (!event) {
    appContainer.innerHTML = '<p>Evento no encontrado.</p>';
    return;
  }

  appContainer.innerHTML = `
    <div class="container card">
      <h2>Editar Evento</h2>
      <form id="edit-event-form">
        <input type="hidden" id="event-id" value="${event.id}">
        <div class="input-group">
          <label for="edit-title">Título:</label>
          <input type="text" id="edit-title" name="title" value="${event.title}" required>
        </div>
        <div class="input-group">
          <label for="edit-description">Descripción:</label>
          <textarea id="edit-description" name="description" required>${event.description}</textarea>
        </div>
        <div class="input-group">
          <label for="edit-date">Fecha:</label>
          <input type="date" id="edit-date" name="date" value="${event.date}" required>
        </div>
        <div class="input-group">
          <label for="edit-time">Hora:</label>
          <input type="time" id="edit-time" name="time" value="${event.time}" required>
        </div>
        <div class="input-group">
          <label for="edit-venueId">Lugar:</label>
          <select id="edit-venueId" name="venueId" required>
            <option value="">Selecciona un lugar</option>
            ${venues.map(venue => `<option value="${venue.id}" ${venue.id === event.venueId ? 'selected' : ''}>${venue.name}</option>`).join('')}
          </select>
        </div>
        <div class="input-group">
          <label for="edit-capacity">Capacidad:</label>
          <input type="number" id="edit-capacity" name="capacity" value="${event.maxAttendees}" min="1" required>
        </div>
        <button type="submit">Actualizar Evento</button>
      </form>
      <button id="cancel-edit-btn" class="back-button">Cancelar</button>
      <div id="edit-event-message" class="message" style="display:none;"></div>
    </div>
  `;

  const editEventForm = document.getElementById('edit-event-form');
  const editEventMessage = document.getElementById('edit-event-message');

  editEventForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(editEventMessage); // Ocultar mensaje previo

    const titleInput = document.getElementById('edit-title');
    const descriptionInput = document.getElementById('edit-description');

    if (!validateInput(titleInput, editEventMessage, 'Título') ||
      !validateInput(descriptionInput, editEventMessage, 'Descripción')) {
      return; // Detener el envío si la validación falla
    }

    const updatedEvent = {
      id: event.id,
      title: titleInput.value,
      description: descriptionInput.value,
      date: document.getElementById('edit-date').value,
      time: document.getElementById('edit-time').value,
      venueId: parseInt(document.getElementById('edit-venueId').value),
      maxAttendees: parseInt(document.getElementById('edit-capacity').value),
      attendees: event.attendees // Mantener la lista de asistentes existente
    };

    try {
      await api.put(`/events/${event.id}`, updatedEvent);
      showMessage(editEventMessage, 'Evento actualizado exitosamente!', 'success');
      navigateTo('#/dashboard/events');
    } catch (error) {
      console.error('Error al actualizar evento:', error);
      showMessage(editEventMessage, 'Hubo un error al actualizar el evento.', 'alert');
    }
  });

  document.getElementById('cancel-edit-btn').onclick = () => navigateTo('#/dashboard');
}

/**
 * Muestra los detalles de un evento específico y permite el registro.
 */
export async function showEventDetails() {
  const user = auth.getUser();
  if (!user) {
    navigateTo('#/login');
    return;
  }

  const eventId = location.hash.split('/').pop();
  let event = null;
  let venue = null;

  try {
    event = await api.get(`/events/${eventId}`);
    if (event && event.venueId) {
      venue = await api.get(`/venues/${event.venueId}`);
    }
  } catch (error) {
    console.error('Error al cargar detalles del evento o lugar:', error);
    appContainer.innerHTML = `<p>Error al cargar el evento. ${error.message}</p>`;
    return;
  }

  if (!event) {
    appContainer.innerHTML = '<p>Evento no encontrado.</p>';
    return;
  }

  // Asegurar que attendees sea un array
  event.attendees = event.attendees || [];

  const isUserRegistered = event.attendees.includes(user.email);
  const isOrganizer = user.role === 'organizer';
  const attendeesCount = event.attendees.length;
  const availableSpots = event.maxAttendees - attendeesCount;
  const isFull = availableSpots <= 0;

  appContainer.innerHTML = `
    <div class="container card">
      <h2>${event.title}</h2>
      <p><strong>Descripción:</strong> ${event.description}</p>
      <p><strong>Fecha:</strong> ${event.date} <strong>Hora:</strong> ${event.time}</p>
      <p><strong>Lugar:</strong> ${venue ? venue.name : 'Desconocido'} (${venue ? venue.location : ''})</p>
      <p><strong>Capacidad:</strong> ${event.maxAttendees}</p>
      <p><strong>Inscritos:</strong> <span id="attendees-count">${attendeesCount}</span></p>
      <p><strong>Cupos disponibles:</strong> <span id="available-spots">${availableSpots}</span></p>

      <div id="registration-section">
        ${isUserRegistered ?
          '<p class="success-message">¡Ya estás registrado en este evento!</p><button id="unregister-event-btn" class="alert-button">Cancelar Registro</button>'
          :
          (isOrganizer ?
            '<p>Como organizador, no necesitas registrarte.</p>'
            :
            (isFull ?
              '<p class="alert-message">Este evento está lleno.</p>'
              :
              '<button id="register-event-btn">Registrarse</button>'
            )
          )
        }
      </div>

      <button id="back-to-events-btn" class="back-button">Volver a Eventos</button>
      <div id="event-details-message" class="message" style="display:none;"></div>
    </div>
  `;

  document.getElementById('back-to-events-btn').onclick = () => navigateTo('#/dashboard');

  const eventDetailsMessage = document.getElementById('event-details-message');
  const registerBtn = document.getElementById('register-event-btn');
  const unregisterBtn = document.getElementById('unregister-event-btn');
  const attendeesCountSpan = document.getElementById('attendees-count');
  const availableSpotsSpan = document.getElementById('available-spots');


  const handleRegister = async () => {
    if (!user || isFull || isUserRegistered) return;
    hideMessage(eventDetailsMessage); // Ocultar mensaje previo

    const updatedAttendees = [...event.attendees, user.email];
    const updatedEvent = { ...event, attendees: updatedAttendees };

    try {
      await api.put(`/events/${eventId}`, updatedEvent);
      showMessage(eventDetailsMessage, '¡Registro exitoso!', 'success');

      // Actualizar la vista dinámicamente
      event.attendees = updatedAttendees; // Actualiza el objeto local
      attendeesCountSpan.textContent = event.attendees.length;
      availableSpotsSpan.textContent = event.maxAttendees - event.attendees.length;

      // Quitar botón de registro y mostrar mensaje de ya registrado
      if (registerBtn) {
        registerBtn.style.display = 'none';
      }
      const newUnregisterBtn = document.createElement('button');
      newUnregisterBtn.id = 'unregister-event-btn';
      newUnregisterBtn.className = 'alert-button';
      newUnregisterBtn.textContent = 'Cancelar Registro';
      document.getElementById('registration-section').innerHTML = '<p class="success-message">¡Ya estás registrado en este evento!</p>';
      document.getElementById('registration-section').appendChild(newUnregisterBtn);
      newUnregisterBtn.onclick = handleUnregister;


    } catch (error) {
      console.error('Error al registrarse en el evento:', error);
      showMessage(eventDetailsMessage, 'Hubo un error al registrarse. Inténtalo de nuevo.', 'alert');
    }
  };

  const handleUnregister = async () => {
    if (!user || !isUserRegistered) return;
    hideMessage(eventDetailsMessage); // Ocultar mensaje previo

    const updatedAttendees = event.attendees.filter(email => email !== user.email);
    const updatedEvent = { ...event, attendees: updatedAttendees };

    try {
      await api.put(`/events/${eventId}`, updatedEvent);
      showMessage(eventDetailsMessage, '¡Registro cancelado exitosamente!', 'success');

      // Actualizar la vista dinámicamente
      event.attendees = updatedAttendees; // Actualiza el objeto local
      attendeesCountSpan.textContent = event.attendees.length;
      availableSpotsSpan.textContent = event.maxAttendees - event.attendees.length;

      // Quitar botón de cancelar registro y mostrar botón de registrarse
      if (unregisterBtn) {
        unregisterBtn.style.display = 'none';
      }
      document.getElementById('registration-section').innerHTML = ''; // Limpiar el contenido previo
      if (!isFull) {
        const newRegisterBtn = document.createElement('button');
        newRegisterBtn.id = 'register-event-btn';
        newRegisterBtn.textContent = 'Registrarse';
        document.getElementById('registration-section').appendChild(newRegisterBtn);
        newRegisterBtn.onclick = handleRegister;
      } else {
        document.getElementById('registration-section').innerHTML = '<p class="alert-message">Este evento está lleno.</p>';
      }


    } catch (error) {
      console.error('Error al cancelar el registro:', error);
      showMessage(eventDetailsMessage, 'Hubo un error al cancelar el registro. Inténtalo de nuevo.', 'alert');
    }
  };

  if (registerBtn) {
    registerBtn.onclick = handleRegister;
  }

  if (unregisterBtn) {
    unregisterBtn.onclick = handleUnregister;
  }
}

/**
 * Muestra la lista de lugares.
 * Solo accesible para organizadores.
 */
export async function showVenues() {
  const user = auth.getUser();
  if (!user || user.role !== 'organizer') {
    navigateTo('#/dashboard');
    return;
  }

  let venuesContent = `
    <div class="container card">
      <h2>Administrar Lugares</h2>
      <div id="venues-list"></div>
      <button id="back-to-dashboard-btn" class="back-button">Volver al Dashboard</button>
      <div id="venues-message" class="message" style="display:none;"></div>
    </div>
  `;
  appContainer.innerHTML = venuesContent;

  const venuesList = document.getElementById('venues-list');
  const venuesMessage = document.getElementById('venues-message');

  try {
    const venues = await api.get('/venues');

    if (venues.length === 0) {
      venuesList.innerHTML = '<p>No hay lugares registrados. ¡Crea uno!</p>';
      return document.getElementById('back-to-dashboard-btn').onclick = () => navigateTo('#/dashboard');
    }

    venuesList.innerHTML = `
      <ul class="item-list">
        ${venues.map(venue => `
            <li>
              <h3>${venue.name}</h3>
              <p><strong>Ubicación:</strong> ${venue.location}</p>
              <p><strong>Capacidad:</strong> ${venue.capacity}</p>
              <div class="item-actions">
                <button class="edit-venue-btn" data-id="${venue.id}">Editar</button>
                <button class="delete-venue-btn" data-id="${venue.id}">Eliminar</button>
              </div>
            </li>
          `).join('')}
      </ul>
    `;

    document.getElementById('back-to-dashboard-btn').onclick = () => navigateTo('#/dashboard');

    document.querySelectorAll('.edit-venue-btn').forEach(button => {
      button.onclick = (e) => navigateTo(`#/dashboard/venues/edit/${e.target.dataset.id}`);
    });

    document.querySelectorAll('.delete-venue-btn').forEach(button => {
      button.onclick = async (e) => {
        if (confirm('¿Estás seguro de que quieres eliminar este lugar?')) {
          hideMessage(venuesMessage); // Ocultar mensaje previo
          try {
            await api.del('/venues/' + e.target.dataset.id);
            showMessage(venuesMessage, 'Lugar eliminado exitosamente!', 'success');
            showVenues(); // Recargar la lista de lugares
          } catch (err) {
            console.error('Error al eliminar el lugar:', err);
            showMessage(venuesMessage, 'Hubo un error al eliminar el lugar.', 'alert');
          }
        }
      };
    });

  } catch (error) {
    console.error('Error al cargar lugares:', error);
    venuesList.innerHTML = '<p>Error al cargar los lugares.</p>';
    showMessage(venuesMessage, 'No se pudieron cargar los lugares. Inténtalo de nuevo más tarde.', 'alert');
  }
}

/**
 * Muestra el formulario para crear un nuevo lugar.
 * Solo accesible para organizadores.
 */
export async function showCreateVenue() {
  const user = auth.getUser();
  if (!user || user.role !== 'organizer') {
    navigateTo('#/dashboard');
    return;
  }

  appContainer.innerHTML = `
    <div class="container card">
      <h2>Crear Nuevo Lugar</h2>
      <form id="create-venue-form">
        <div class="input-group">
          <label for="name">Nombre del Lugar:</label>
          <input type="text" id="name" name="name" required>
        </div>
        <div class="input-group">
          <label for="location">Ubicación:</label>
          <input type="text" id="location" name="location" required>
        </div>
        <div class="input-group">
          <label for="capacity">Capacidad:</label>
          <input type="number" id="capacity" name="capacity" min="1" required>
        </div>
        <button type="submit">Crear Lugar</button>
      </form>
      <button id="cancel-venue-btn" class="back-button">Cancelar</button>
      <div id="create-venue-message" class="message" style="display:none;"></div>
    </div>
  `;

  const createVenueForm = document.getElementById('create-venue-form');
  const createVenueMessage = document.getElementById('create-venue-message');

  createVenueForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(createVenueMessage); // Ocultar mensaje previo

    const nameInput = document.getElementById('name');
    const locationInput = document.getElementById('location');

    if (!validateInput(nameInput, createVenueMessage, 'Nombre del Lugar') ||
      !validateInput(locationInput, createVenueMessage, 'Ubicación')) {
      return; // Detener el envío si la validación falla
    }

    const newVenue = {
      name: nameInput.value,
      location: locationInput.value,
      capacity: parseInt(document.getElementById('capacity').value)
    };

    try {
      await api.post('/venues', newVenue);
      showMessage(createVenueMessage, 'Lugar creado exitosamente!', 'success');
      navigateTo('#/dashboard/venues');
    } catch (error) {
      console.error('Error al crear lugar:', error);
      showMessage(createVenueMessage, 'Hubo un error al crear el lugar.', 'alert');
    }
  });

  document.getElementById('cancel-venue-btn').onclick = () => navigateTo('#/dashboard');
}

/**
 * Muestra el formulario para editar un lugar existente.
 * Solo accesible para organizadores.
 */
export async function showEditVenue() {
  const user = auth.getUser();
  if (!user || user.role !== 'organizer') {
    navigateTo('#/dashboard');
    return;
  }

  const venueId = location.hash.split('/').pop();
  let venue = null;

  try {
    venue = await api.get(`/venues/${venueId}`);
  } catch (error) {
    console.error('Error al cargar datos del lugar:', error);
    appContainer.innerHTML = `<p>Error al cargar el lugar. ${error.message}</p>`;
    return;
  }

  if (!venue) {
    appContainer.innerHTML = '<p>Lugar no encontrado.</p>';
    return;
  }

  appContainer.innerHTML = `
    <div class="container card">
      <h2>Editar Lugar</h2>
      <form id="edit-venue-form">
        <input type="hidden" id="venue-id" value="${venue.id}">
        <div class="input-group">
          <label for="edit-name">Nombre del Lugar:</label>
          <input type="text" id="edit-name" name="name" value="${venue.name}" required>
        </div>
        <div class="input-group">
          <label for="edit-location">Ubicación:</label>
          <input type="text" id="edit-location" name="location" value="${venue.location}" required>
        </div>
        <div class="input-group">
          <label for="edit-capacity">Capacidad:</label>
          <input type="number" id="edit-capacity" name="capacity" value="${venue.capacity}" min="1" required>
        </div>
        <button type="submit">Actualizar Lugar</button>
      </form>
      <button id="cancel-edit-venue-btn" class="back-button">Cancelar</button>
      <div id="edit-venue-message" class="message" style="display:none;"></div>
    </div>
  `;

  const editVenueForm = document.getElementById('edit-venue-form');
  const editVenueMessage = document.getElementById('edit-venue-message');
  const cancelEditVenueBtn = document.getElementById('cancel-edit-venue-btn');

  editVenueForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessage(editVenueMessage); // Ocultar mensaje previo

    const nameInput = document.getElementById('edit-name');
    const locationInput = document.getElementById('edit-location');

    if (!validateInput(nameInput, editVenueMessage, 'Nombre del Lugar') ||
      !validateInput(locationInput, editVenueMessage, 'Ubicación')) {
      return; // Detener el envío si la validación falla
    }

    const updatedVenue = {
      id: venue.id,
      name: nameInput.value,
      location: locationInput.value,
      capacity: parseInt(document.getElementById('edit-capacity').value)
    };

    try {
      await api.put(`/venues/${venue.id}`, updatedVenue);
      showMessage(editVenueMessage, 'Lugar actualizado exitosamente!', 'success');
      navigateTo('#/dashboard/venues');
    } catch (error) {
      console.error('Error al actualizar lugar:', error);
      showMessage(editVenueMessage, 'Hubo un error al actualizar el lugar.', 'alert');
    }
  });

  cancelEditVenueBtn.onclick = () => navigateTo('#/dashboard');
}