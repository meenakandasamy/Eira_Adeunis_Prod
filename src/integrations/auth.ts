import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export const loginUser = async (email: string, encryptedPassword: string) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/login`, {
      email,
      password: encryptedPassword, // ✅ correct key name expected by backend
    });

    console.log('Login response:', response.data);

    return response.data;
  } catch (error: any) {
    console.error('Login failed:', error.response?.data || error.message);
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const res = await fetch(`${import.meta.env.VITE_API_BASE_URL}/forgotPassword`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ emailId: email }), // ✅ fixed key
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.statusDescription || 'Failed to send reset link');
  }

  return data;
}
export async function fetchUserTypes(): Promise<{ id: number; userType: string }[]> {
  const res = await fetch(`${API_BASE_URL}/userType/findUserTypeList`);
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Failed to fetch user types');
  return data;
}

export async function fetchSubscriptionList(): Promise<{ id: number; subscriptionType: string }[]> {
  const res = await fetch(`${API_BASE_URL}/subscription/findSubscriptionList`);
  const data = await res.json();

  if (!res.ok) throw new Error(data.message || 'Failed to fetch subscriptions');
  return data;
}
export async function signupUser(data: {
  firstName: string;
  lastName: string;
  emailId: string;
  mobileNo: string;
  customerName: string;
  domain: string;
  userTypeId: number;
  subscriptionId: number;
}) {
  const res = await fetch(`${API_BASE_URL}/signUp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error('Signup failed');
  }

  return res.json();
}



