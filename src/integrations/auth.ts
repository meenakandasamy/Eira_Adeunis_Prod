import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const loginUser = async (email: string, password: string) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/login`, {
      email,
      password,
    })

    console.log('Login response:', response.data) // ✅ Inspect this

    return response.data
  } catch (error: any) {
    console.error('Login failed:', error.response?.data || error.message)
    throw new Error(error.response?.data?.message || 'Login failed')
  }
}

