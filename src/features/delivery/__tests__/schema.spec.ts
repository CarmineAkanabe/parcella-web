import { describe, expect, it } from 'vitest'
import {
  UUID_REGEX,
  createDeliverySchema,
  deliveryLocationSchema,
  receiverEmailLookupSchema,
  receiverPhoneLookupSchema,
  step1LocationsSchema,
  step2PackageSchema,
} from '../schema'

describe('delivery/schema', () => {
  const validPickup = {
    lat: 4.0511,
    lng: 9.7043,
    address: 'Akwa Boulevard de la Liberté, Douala',
  }
  const validDestination = {
    lat: 4.0268,
    lng: 9.6982,
    address: 'Bonapriso Rue Njo-Njo, Douala',
  }
  const sampleReceiverId = '3fa85f64-5717-4562-b3fc-2c963f66afa6'
  const sampleDriverId = '0b3f6c0e-1234-4abc-89de-112233445566'

  describe('deliveryLocationSchema & step1LocationsSchema', () => {
    it('accepts valid Cameroon coordinates and 1..255 char address', () => {
      expect(deliveryLocationSchema.safeParse(validPickup).success).toBe(true)
      expect(
        step1LocationsSchema.safeParse({
          pickup: validPickup,
          destination: validDestination,
        }).success,
      ).toBe(true)
    })

    it('rejects out-of-range coordinates or addresses over 255 chars', () => {
      expect(
        deliveryLocationSchema.safeParse({ ...validPickup, lat: 95 }).success,
      ).toBe(false)
      expect(
        deliveryLocationSchema.safeParse({ ...validPickup, lng: -185 }).success,
      ).toBe(false)
      expect(
        deliveryLocationSchema.safeParse({ ...validPickup, address: '   ' }).success,
      ).toBe(false)
      expect(
        deliveryLocationSchema.safeParse({
          ...validPickup,
          address: 'A'.repeat(256),
        }).success,
      ).toBe(false)
    })
  })

  describe('step2PackageSchema', () => {
    it('accepts valid packageSize and 1..500 char description', () => {
      for (const size of ['SMALL', 'MEDIUM', 'LARGE'] as const) {
        expect(
          step2PackageSchema.safeParse({
            packageSize: size,
            packageDescription: 'Signed legal contracts & documents',
          }).success,
        ).toBe(true)
      }
    })

    it('rejects blank or > 500 char descriptions and unknown sizes', () => {
      expect(
        step2PackageSchema.safeParse({
          packageSize: 'SMALL',
          packageDescription: '   ',
        }).success,
      ).toBe(false)

      expect(
        step2PackageSchema.safeParse({
          packageSize: 'MEDIUM',
          packageDescription: 'X'.repeat(501),
        }).success,
      ).toBe(false)

      expect(
        step2PackageSchema.safeParse({
          packageSize: 'HUGE',
          packageDescription: 'Box',
        }).success,
      ).toBe(false)
    })
  })

  describe('receiverEmailLookupSchema & receiverPhoneLookupSchema', () => {
    it('validates email lookup inputs', () => {
      expect(
        receiverEmailLookupSchema.safeParse({ email: 'alice.ngong@example.cm' }).success,
      ).toBe(true)
      expect(
        receiverEmailLookupSchema.safeParse({ email: 'not-an-email' }).success,
      ).toBe(false)
    })

    it('validates Cameroon phone lookup inputs', () => {
      expect(
        receiverPhoneLookupSchema.safeParse({ phone: '237677894210' }).success,
      ).toBe(true)
      expect(
        receiverPhoneLookupSchema.safeParse({ phone: '+237677894210' }).success,
      ).toBe(false)
    })
  })

  describe('createDeliverySchema & UUID_REGEX', () => {
    it('accepts a complete valid delivery payload with UUIDs', () => {
      expect(UUID_REGEX.test(sampleReceiverId)).toBe(true)
      expect(UUID_REGEX.test('not-a-uuid')).toBe(false)

      const result = createDeliverySchema.safeParse({
        pickup: validPickup,
        destination: validDestination,
        packageSize: 'MEDIUM',
        packageDescription: 'Boxed laptop charger',
        receiverId: sampleReceiverId,
        driverId: sampleDriverId,
      })
      expect(result.success).toBe(true)
    })

    it('rejects non-UUID receiverId or driverId', () => {
      expect(
        createDeliverySchema.safeParse({
          pickup: validPickup,
          destination: validDestination,
          packageSize: 'SMALL',
          packageDescription: 'Documents',
          receiverId: '123',
          driverId: sampleDriverId,
        }).success,
      ).toBe(false)
    })
  })
})
