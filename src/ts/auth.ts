import axios from 'axios';

interface LoginResponse {
  token: string;
}

const API_URL = 'http://192.168.1.80:3000';






export async function login(email: string, password: string): Promise<string> {
  try {
    console.log(`${API_URL}/usuarios/login`, { email, password })
    
    const response = await axios.post<LoginResponse>(`${API_URL}/usuarios/login`, { email, password });
    console.log('Login exitoso:', response.data);
    return response.data.token;
  } catch (error: any) {
    console.error('Error en login:', error.response?.data || error.message);
    throw error;
  }
}
