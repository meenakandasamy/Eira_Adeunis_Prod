import { baseUrl } from './baseUrl'

export const loginUser = async (email: string, encryptedPassword: string) => {
  try {
    const response = await baseUrl.post('/login', {
      email,
      password: encryptedPassword,
    })

    console.log('Login response:', response.data)
    return response.data
  } catch (error: any) {
    console.error('Login failed:', error.response?.data || error.message)
    throw new Error(error.response?.data?.message || 'Login failed')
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
    throw new Error(error.response?.data?.message || 'Signup failed')
  }
}
