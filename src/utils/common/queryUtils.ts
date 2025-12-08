import { useMutation, useQueries, useQuery } from '@tanstack/react-query'
import { getContext } from '@/integrations/tanstack-query/root-provider'
import { toast } from 'sonner'

const { queryClient } = getContext()

export interface QueryConfig {
  queryKey: string
  api: any
  setState?: any
  id?: string | object | number | undefined | null
  args?: Array<any>
}

// Refetch queries
const refetchQuery = (queryKey: string) =>
  queryClient.refetchQueries({
    queryKey: [queryKey],
  })

// Invalidate queries
const invalidateQuery = (queryKey: string) =>
  queryClient.invalidateQueries({
    queryKey: [queryKey],
  })

const useQueryFn = (queryConfig: QueryConfig) => {
  const { queryKey, api, setState, id } = queryConfig
  const { data, isLoading, isError } = useQuery({
    queryKey: id ? [queryKey, id] : [queryKey],
    queryFn: async () => {
      const response = await api(id)
      setState && setState(response)
      return response
    },
    enabled: typeof id === 'undefined' || id != null,
  })

  return { data, isLoading, isError }
}

// Multi-query hook
const useQueriesFn = (queryConfig: Array<QueryConfig>) => {
  const response = useQueries({
    queries: queryConfig.map(({ queryKey, api, setState, id }) => ({
      queryKey: id ? [queryKey, id] : [queryKey],
      queryFn: async () => {
        const responseData = await api(id)
        setState?.(responseData)
        return responseData
      },
      enabled: id ? !!id : true,
    })),
  })

  const isLoading = response.some((res) => res.isLoading)
  const isError = response.some((res) => res.isError)
  const status = response.map((res) => res.status)
  const data = response.map((res) => res.data)
  return { data, isLoading, status, isError }
}

const useQueriesFnWithId = (queryConfig: Array<QueryConfig>) => {
  const response = useQueries({
    queries: queryConfig.map(({ queryKey, api, setState, id }) => ({
      queryKey: [queryKey, id],
      queryFn: async () => {
        const responseData = await api(id)
        setState?.(responseData)
        return responseData
      },
      enabled: !!id,
    })),
  })
  const isLoading = response.some((res) => res.isLoading)
  const isError = response.some((res) => res.isError)
  return { response, isLoading, isError }
}
const useQueriesFnWithIdd = (queryConfig: Array<QueryConfig>) => {
  const response = useQueries({
    queries: queryConfig.map(({ queryKey, api, setState, args = [] }) => ({
      queryKey: [queryKey, ...args], // Include all args in key
      queryFn: async () => {
        const responseData = await api(...args)
        setState?.(responseData)
        return responseData
      },
      enabled: args.every((arg) => arg !== undefined && arg !== null),
    })),
  })

  const isLoading = response.some((res) => res.isLoading)
  const isError = response.some((res) => res.isError)

  return { response, isLoading, isError }
}
const useQueriesmultiiId = (queryConfig: Array<QueryConfig>) => {
  const response = useQueries({
    queries: queryConfig.map(({ queryKey, api, setState, args = [] }) => ({
      queryKey: [queryKey, ...args], // all 3 args included
      queryFn: async () => {
        const responseData = await api(...args) // supports any number of args
        setState?.(responseData)
        return responseData
      },
      enabled: args.every((arg) => arg !== undefined && arg !== null),
    })),
  })

  const isLoading = response.some((res) => res.isLoading)
  const isError = response.some((res) => res.isError)

  return { response, isLoading, isError }
}


const useDependentQueries = (
  dependentStatus: Array<'success' | 'pending' | 'error'>,
  dependentResponse: Array<any>,
  dependentLogic: (response: any, response2: any) => any,
  queryConfig: Array<QueryConfig>,
) => {
  const isStatusSuccess = dependentStatus.every(
    (status) => status === 'success',
  )
  console.log(isStatusSuccess, 'isStatusSuccess')

  const response = useQueries({
    queries: queryConfig.map(({ queryKey, api, setState }) => ({
      queryKey: [queryKey],
      queryFn: async () => {
        const responseData = await api()
        const formattedData = dependentLogic(responseData, dependentResponse)
        setState?.(formattedData)
        return formattedData
      },
      enabled: isStatusSuccess,
    })),
  })

  const isLoading = isStatusSuccess && response.some((res) => res.isLoading)
  const isError = isStatusSuccess && response.some((res) => res.isError)
  const data = response.map((res) => res.data)

  return {
    response: isStatusSuccess ? data : [],
    isLoading,
    isError,
  }
}

const useDependentQueriesWithId = (
  dependentStatus: Array<'success' | 'pending' | 'error'>,
  dependentResponse: Array<any>,
  dependentLogic: (response: any, response2: any) => any,
  queryConfig: Array<QueryConfig>,
) => {
  const isStatusSuccess = dependentStatus.every(
    (status) => status === 'success',
  )

  const response = useQueries({
    queries: queryConfig.map(({ queryKey, api, setState, id }) => ({
      queryKey: [queryKey, id],
      queryFn: async () => {
        const responseData = await api(id)
        const formattedData = dependentLogic(responseData, dependentResponse)
        setState?.(formattedData)
        return formattedData
      },
      enabled: isStatusSuccess && !!id,
    })),
  })

  const isLoading = isStatusSuccess && response.some((res) => res.isLoading)
  const isError = isStatusSuccess && response.some((res) => res.isError)
  const data = response.map((res) => res.data)

  return {
    response: isStatusSuccess ? data : [],
    isLoading,
    isError,
  }
}
// Mutation hook
// const useMutationFn = (api: any, refetch?: string, fetch?: string) => {
//   const mutation = useMutation({
//     mutationFn: (data: any) => api(data),

//     onSuccess: (response: any) => {
//       // ✅ Removed toast.success here
//       if (refetch) refetchQuery(refetch)
//       if (fetch) refetchQuery(fetch)
//     },

// onError: (error: any) => {
//   let errorMessage =
//     error?.response?.data?.statusDescription ||
//     error?.response?.data?.message ||
//     error?.response?.data ||
//     error?.message ||
//     'Something went wrong. Please try again.'

//   // if (typeof errorMessage === 'string') {
//   //   const msg = errorMessage.toLowerCase()


//   //   if (msg.includes('customer')) {
//   //     toast.error('Customer name already exists.')
//   //     return        
//   //   }

//   //   if (msg.includes('userrole_unique_role_customer')) {
//   //     toast.error('Role name already exists.')
//   //     return
//   //   }

//   //   if (msg.includes('email') && msg.includes('exists')) {
//   //     toast.error('Email already exists.')
//   //     return
//   //   }

//   //   if (msg.includes('uplicate')) {
//   //     toast.error('Duplicate entry detected.')
//   //     return
//   //   }

//   //   if (errorMessage.length > 120) {
//   //     toast.error('Something went wrong. Please check your input.')
//   //     return
//   //   }
//   // }
//   // console.log(errorMessage,"errorMessage");
  

//   toast.error(errorMessage)
// }


//   })

//   return mutation
// }
const useMutationFn = (api: any, refetch: any,fetch?: any) => {
  const mutation = useMutation({
    mutationFn: (data: any) => api(data),

 
    onSuccess: () => {
      // refetchQuery(refetch);
      refetchQuery(fetch);
    },
    onError: (error: any) => {
      console.error(error);
    },
  });
  console.log(mutation);
  
  return mutation;
};

export {
  useQueryFn,
  useMutationFn,
  useQueriesFn,
  useQueriesFnWithId,
  useQueriesFnWithIdd,
  useDependentQueries,
  useQueriesmultiiId,
  useDependentQueriesWithId,
  invalidateQuery,
  refetchQuery,
}