import axios from 'axios';

// Crear instancia de axios preconfigurada
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  },
  timeout: 10000 // 10 segundos de timeout
});

// Interceptor para agregar token automáticamente
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar respuestas y errores 401
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      // Solo redirigir si no estamos ya en login
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ==========================================
// SERVICIOS DE AUTENTICACIÓN
// ==========================================

// Función de login
export const login = async (email, password) => {
  try {
    const response = await apiClient.post('/api/login', {
      email,
      password
    });
    
    const { access_token, token, user } = response.data;
    const authToken = access_token || token; // Manejar ambos formatos
    
    // Guardar token en localStorage
    localStorage.setItem('access_token', authToken);
    
    return { user, token: authToken };
  } catch (error) {
    console.error('Login error:', error);
    throw error.response?.data || error.message;
  }
};

// Función de logout
export const logout = async () => {
  try {
    await apiClient.post('/api/logout');
  } catch (error) {
    console.error('Error during logout:', error);
  } finally {
    // Siempre eliminar el token del localStorage
    localStorage.removeItem('access_token');
  }
};

// Función para obtener usuario actual
export const getCurrentUser = async () => {
  try {
    const response = await apiClient.get('/api/me');
    return response.data.user || response.data; // Manejar ambos formatos
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Función de registro
export const register = async (userData) => {
  try {
    const response = await apiClient.post('/api/register', userData);
    const { access_token, token, user } = response.data;
    const authToken = access_token || token; // Manejar ambos formatos
    
    // Guardar token en localStorage
    localStorage.setItem('access_token', authToken);
    
    return { user, token: authToken };
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ==========================================
// SERVICIOS PARA CLIENTES
// ==========================================

// Obtener todos los clientes
export const getClients = async () => {
  try {
    const response = await apiClient.get('/api/clients');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Crear nuevo cliente
export const createClient = async (clientData) => {
  try {
    const response = await apiClient.post('/api/clients', clientData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Obtener cliente específico
export const getClient = async (id) => {
  try {
    const response = await apiClient.get(`/api/clients/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Actualizar cliente
export const updateClient = async (id, clientData) => {
  try {
    const response = await apiClient.put(`/api/clients/${id}`, clientData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Eliminar cliente
export const deleteClient = async (id) => {
  try {
    const response = await apiClient.delete(`/api/clients/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ==========================================
// SERVICIOS PARA CITAS/TURNOS
// ==========================================

// Obtener todas las citas
export const getAppointments = async () => {
  try {
    const response = await apiClient.get('/api/appointments');
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Crear nueva cita
export const createAppointment = async (appointmentData) => {
  try {
    const response = await apiClient.post('/api/appointments', appointmentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Obtener cita específica
export const getAppointment = async (id) => {
  try {
    const response = await apiClient.get(`/api/appointments/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Actualizar cita
export const updateAppointment = async (id, appointmentData) => {
  try {
    const response = await apiClient.put(`/api/appointments/${id}`, appointmentData);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Eliminar cita
export const deleteAppointment = async (id) => {
  try {
    const response = await apiClient.delete(`/api/appointments/${id}`);
    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// ==========================================
// EXPORTAR CLIENTE POR DEFECTO
// ==========================================

export default apiClient;
