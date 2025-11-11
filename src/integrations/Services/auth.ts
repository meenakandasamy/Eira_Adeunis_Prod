import { baseUrl } from './baseUrl'

export const loginUser = async (email: string, encryptedPassword: string) => {
  try {
    const response = await baseUrl.post('/login', {
      email,
      password: encryptedPassword,
    })
    return response.data
  } catch (error: any) {
    const status = error.response?.status
    const messages: Record<number, string> = {
      404: 'User not found',
      403: 'Too many login attempts',
      406: 'Invalid credentials',
      500: 'Something went wrong',
    }
    throw new Error(
      messages[status] || error.response?.data?.message || 'Login failed',
    )
  }
}

export async function forgotPassword(
  email: string,
): Promise<{ message: string }> {
  try {
    const response = await baseUrl.post('/forgotPassword', {
      emailId: email,
    })

    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.statusDescription || 'Failed to send reset link',
    )
  }
}

export async function fetchUserTypes(): Promise<
  Array<{ id: number; userType: string }>
> {
  try {
    const response = await baseUrl.get('/userType/findUserTypeList')
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch user types',
    )
  }
}

export async function fetchSubscriptionList(): Promise<
  Array<{ id: number; subscriptionType: string }>
> {
  try {
    const response = await baseUrl.get('/subscription/findSubscriptionList')
    return response.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || 'Failed to fetch subscriptions',
    )
  }
}

export async function signupUser(data: {
  firstName: string
  lastName: string
  emailId: string
  mobileNo: string
  customerName: string
  domain: string
  userTypeId: number
  subscriptionId: number
}) {
  try {
    const response = await baseUrl.post('/signUp', data)
    return response.data
 } catch (error: any) {
  console.log("🔥 BACKEND RESPONSE DATA:", error?.response?.data);

  // Backend sends plain string like: "Customer Name already exists"
  const backendMessage =
    typeof error?.response?.data === "string"
      ? error.response.data
      : error?.response?.data?.message ||
        error?.response?.data?.statusDescription ||
        error?.response?.data?.error ||
        "Signup failed";

  throw new Error(backendMessage);
}
}
