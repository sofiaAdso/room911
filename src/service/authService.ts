// src/service/authService.ts
const API_URL = "http://localhost:8080/api"; // URL directa al backend

export const apiService = {
  // Test de conexión al servidor
  testConnection: async () => {
    console.log('🔍 Probando conexión a:', API_URL);
    try {
      const response = await fetch(`http://localhost:8080`, {
        method: 'GET',
        mode: 'no-cors'
      });
      console.log('✅ Servidor respondió:', response.ok);
      return true;
    } catch (error) {
      console.error('❌ Error de conexión:', error);
      console.error('Verifica que:');
      console.error('1. El backend esté corriendo en http://localhost:8080');
      console.error('2. No haya problemas de CORS');
      console.error('3. El servidor no esté bloqueado por firewall');
      return false;
    }
  },
  validateEmployeeId: async (identification: string) => {
    try {
      // Intenta obtener todos los empleados y buscar por identification
      const response = await fetch(`${API_URL}/employees`);
      
      if (response.ok) {
        const employees = await response.json();
        const employee = employees.find((emp: { identification: string }) => emp.identification === identification);
        
        if (employee) {
          return {
            success: true,
            access_status: employee.active ? 'Authorized' : 'Denied'
          };
        }
      }
      
      return { success: false };
    } catch (error) {
      console.error("Error validating employee:", error);
      return { success: false };
    }
  },

  checkAccess: async (identification: string) => {
    // Asegúrate de enviar el ID como string si en Postgres es VARCHAR
    const response = await fetch(`${API_URL}/access/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identification: String(identification) }) 
    });
    return response.json();
  },

  validateAdminCredentials: async (username: string, password: string) => {
    try {
      console.log('Intentando login con:', { username, password });
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      console.log('Status de respuesta:', response.status);
      const data = await response.json();
      console.log('Respuesta del servidor:', data);
      
      if (response.ok && data.token) {
        localStorage.setItem('token', data.token);
        return { success: true };
      } else if (response.ok && !data.token) {
        // El servidor respondió OK pero sin token
        localStorage.setItem('token', 'dummy-token');
        console.warn('Token no recibido, usando token dummy');
        return { success: true };
      } else {
        const errorMsg = data.message || data.error || 'Credenciales incorrectas';
        console.error('Login failed:', errorMsg);
        return { success: false, message: errorMsg };
      }
    } catch (error) {
      console.error('Error validating credentials:', error);
      return { success: false, message: 'Error en la conexión con el servidor' };
    }
  },

  registerAdmin: async (username: string, password: string, roleName = 'ROLE_ADMIN') => {
    try {
      const token = localStorage.getItem('token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ username, password, roleName })
      });

      const raw = await response.text();
      let message = '';

      try {
        const json = raw ? JSON.parse(raw) : null;
        message = json?.message || json?.error || '';
      } catch {
        message = raw;
      }

      if (response.ok) {
        return { success: true, message: message || 'Administrador registrado exitosamente' };
      }

      if (response.status === 401 || response.status === 403) {
        return { success: false, message: message || 'Sesión inválida o sin permisos para registrar administradores' };
      }

      return { success: false, message: message || `No se pudo registrar (HTTP ${response.status})` };
    } catch (error) {
      console.error('Error registrando administrador:', error);
      return { success: false, message: 'Error en la conexión con el servidor' };
    }
  },

  getAllDepartments: async () => {
    try {
      const token = localStorage.getItem('token');
      const headers: HeadersInit = {
        'Content-Type': 'application/json'
      };
      
      // Agregar token si existe
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      
      const response = await fetch(`${API_URL}/departments`, {
        method: 'GET',
        headers
      });
      
      if (response.ok) {
        const data = await response.json();
        return data.map((d: { department_name: string }) => d.department_name);
      }
      
      console.warn('No se pudieron cargar departamentos del backend:', response.status);
      return [];
    } catch (error) {
      console.error('Error obteniendo departamentos:', error);
      return [];
    }
  }
};
