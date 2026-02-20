// src/service/authService.ts
const API_URL = "http://localhost:8080/api";

export const apiService = {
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
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    const data = await response.json();
      
      if (response.ok) {
        localStorage.setItem('token', data.token);
        return { success: true };
      } else {
        return { success: false, message: 'Credenciales incorrectas' };
      }

  }
};
