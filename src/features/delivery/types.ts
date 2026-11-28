import type {
  DeliveryDriverSummary,
  DeliveryParticipant,
  DeliveryResponse,
  DeliveryStatus,
  Location,
  PackageSize,
  Page,
  PaymentStatus,
  VehicleType,
} from '@/shared/types'

export type {
  DeliveryDriverSummary,
  DeliveryParticipant,
  DeliveryResponse,
  DeliveryStatus,
  Location,
  PackageSize,
  Page,
  PaymentStatus,
  VehicleType,
}

export type DriverCandidateSort = 'DISTANCE' | 'RATING' | 'TRUST'
export type DeliveryRoleView = 'sender' | 'receiver' | 'driver'

export interface UserLookupResponse {
  id: string
  fullName: string
}

export interface DeliveryQuotePayload {
  pickup: Location
  destination: Location
  packageSize: PackageSize
}

export interface DeliveryQuoteResponse {
  distanceMeters: number
  baseFee: number
  distanceFee: number
  sizeModifier: number
  total: number
}

export interface DriverCandidate {
  driverId: string
  fullName: string
  avatarUrl: string | null
  averageRating: number
  trustScore: number
  distanceMeters: number
  vehicleType: VehicleType
}

export interface ListDriverCandidatesParams {
  pickupLat: number
  pickupLng: number
  packageSize: PackageSize
  sort?: DriverCandidateSort
  radiusMeters?: number
  page?: number
  size?: number
}

export interface CreateDeliveryPayload {
  pickup: Location
  destination: Location
  packageDescription: string
  packageSize: PackageSize
  receiverId: string
  driverId: string
}

export interface ListDeliveriesParams {
  as?: DeliveryRoleView
  status?: DeliveryStatus
  page?: number
  size?: number
}
