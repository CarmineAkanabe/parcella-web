import { z } from 'zod'
import { cameroonPhoneSchema } from '@/shared/utils'

export const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const deliveryLocationSchema = z.object({
  lat: z
    .number({ message: 'Please place a pin on the map' })
    .min(-90, 'Latitude must be at least -90')
    .max(90, 'Latitude must be at most 90'),
  lng: z
    .number({ message: 'Please place a pin on the map' })
    .min(-180, 'Longitude must be at least -180')
    .max(180, 'Longitude must be at most 180'),
  address: z
    .string()
    .trim()
    .min(1, 'Address description is required')
    .max(255, 'Address must be 255 characters or less'),
})

export const step1LocationsSchema = z.object({
  pickup: deliveryLocationSchema,
  destination: deliveryLocationSchema,
})

export const step2PackageSchema = z.object({
  packageSize: z.enum(['SMALL', 'MEDIUM', 'LARGE'] as const, {
    message: 'Please select a package size tier',
  }),
  packageDescription: z
    .string()
    .trim()
    .min(1, 'Please describe the package contents')
    .max(500, 'Package description must be 500 characters or less'),
})

export const receiverEmailLookupSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Enter a valid email address')
    .max(255, 'Email must be 255 characters or less'),
})

export const receiverPhoneLookupSchema = z.object({
  phone: cameroonPhoneSchema,
})

export const createDeliverySchema = z.object({
  pickup: deliveryLocationSchema,
  destination: deliveryLocationSchema,
  packageSize: z.enum(['SMALL', 'MEDIUM', 'LARGE'] as const, {
    message: 'Please select a package size tier',
  }),
  packageDescription: z
    .string()
    .trim()
    .min(1, 'Please describe the package contents')
    .max(500, 'Package description must be 500 characters or less'),
  receiverId: z
    .string()
    .trim()
    .regex(UUID_REGEX, 'Please look up and select a registered customer as receiver'),
  driverId: z
    .string()
    .trim()
    .regex(UUID_REGEX, 'Please select a nearby available courier'),
})

export type Step1LocationsValues = z.infer<typeof step1LocationsSchema>
export type Step2PackageValues = z.infer<typeof step2PackageSchema>
export type CreateDeliveryValues = z.infer<typeof createDeliverySchema>
