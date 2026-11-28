import { apiClient } from '@/shared/api'
import type { DeliveryResponse, Page } from '@/shared/types'
import type {
  CreateDeliveryPayload,
  DeliveryQuotePayload,
  DeliveryQuoteResponse,
  DriverCandidate,
  ListDeliveriesParams,
  ListDriverCandidatesParams,
  UserLookupResponse,
} from './types'

export async function lookupCustomerApi(params: {
  email?: string
  phone?: string
}): Promise<UserLookupResponse> {
  const queryParams: Record<string, string> = {}
  if (params.email) {
    queryParams.email = params.email.trim()
  } else if (params.phone) {
    queryParams.phone = params.phone.trim()
  }

  const response = await apiClient.get<UserLookupResponse>('/users/lookup', {
    auth: 'user',
    params: queryParams,
  })
  return response.data
}

export async function fetchDeliveryQuoteApi(
  payload: DeliveryQuotePayload,
): Promise<DeliveryQuoteResponse> {
  const response = await apiClient.post<DeliveryQuoteResponse>('/deliveries/quote', payload, {
    auth: 'user',
  })
  return response.data
}

export async function listDriverCandidatesApi(
  params: ListDriverCandidatesParams,
): Promise<Page<DriverCandidate>> {
  const queryParams: Record<string, unknown> = {
    pickupLat: params.pickupLat,
    pickupLng: params.pickupLng,
    packageSize: params.packageSize,
  }
  if (params.sort) {
    queryParams.sort = params.sort
  }
  if (typeof params.radiusMeters === 'number') {
    queryParams.radiusMeters = params.radiusMeters
  }
  if (typeof params.page === 'number') {
    queryParams.page = params.page
  }
  if (typeof params.size === 'number') {
    queryParams.size = params.size
  }

  const response = await apiClient.get<Page<DriverCandidate>>('/deliveries/driver-candidates', {
    auth: 'user',
    params: queryParams,
  })
  return response.data
}

export async function createDeliveryApi(
  payload: CreateDeliveryPayload,
): Promise<DeliveryResponse> {
  const response = await apiClient.post<DeliveryResponse>('/deliveries', payload, {
    auth: 'user',
  })
  return response.data
}

export async function listDeliveriesApi(
  params?: ListDeliveriesParams,
): Promise<Page<DeliveryResponse>> {
  const queryParams: Record<string, unknown> = {}
  if (params?.as) {
    queryParams.as = params.as
  }
  if (params?.status) {
    queryParams.status = params.status
  }
  if (typeof params?.page === 'number') {
    queryParams.page = params.page
  }
  if (typeof params?.size === 'number') {
    queryParams.size = params.size
  }

  const response = await apiClient.get<Page<DeliveryResponse>>('/deliveries', {
    auth: 'user',
    params: queryParams,
  })
  return response.data
}

export async function getDeliveryByIdApi(id: string): Promise<DeliveryResponse> {
  const response = await apiClient.get<DeliveryResponse>(`/deliveries/${id}`, {
    auth: 'user',
  })
  return response.data
}
