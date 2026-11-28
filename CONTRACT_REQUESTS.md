# Parcella Backend Contract Requests & Feedback

This document tracks schema enhancements, missing fields, or contract improvements requested by the frontend team across backend slices.

---

## 1. Slice 3 Feedback & Requests

### CR-001: Add `licenseUploaded: boolean` to `DriverSummary` in `UserResponse` — **RESOLVED (Slice 4)**
- **Status:** **RESOLVED** in `.docs/api/slice-4.md` §0.1.
- **Resolution:** `GET /me` and every `UserResponse` now includes `driver.licenseUploaded: boolean`. The temporary session-only upload flag in `DriverVerificationCard.vue` has been replaced with cross-session `driver.licenseUploaded` logic.

---

## 2. Slice 4 Feedback & Requests (for Backend Slice 5 / 6)

### CR-002: Clarify `LocationRequest.address` Max Length (`255` in Slice 4 vs `500` in Slice 2)
- **Current Behavior:**
  - In `.docs/api/slice_2.md`, `registeredLocation.address` on `POST /auth/register` and `PATCH /me` allows up to **500 characters** (`@Size(max = 500)`).
  - In `.docs/api/slice-4.md` §1, `LocationRequest` (`pickup.address` and `destination.address` on `POST /deliveries/quote` and `POST /deliveries`) specifies **`1..255 chars`**.
- **Frontend Impact:**
  If a customer pre-fills their delivery pickup from their `registeredLocation` (or picks a verbose OpenStreetMap Nominatim `display_name`) whose address is between 256 and 500 characters, `POST /deliveries/quote` and `POST /deliveries` will reject it with `422 Unprocessable Entity` on `pickup.address` / `destination.address`.
- **Frontend Mitigation (Slice F4):**
  `LocationPicker.vue` and `deliveryLocationSchema` now cap/truncate `address` strings at **255 characters** so they are valid across all endpoints.
- **Question / Request for Backend:**
  Should `LocationRequest.address` be unified to `255` characters or `500` characters across both user profile locations and delivery pickup/destination locations?

### CR-003: Include `vehicleType` (and optionally `plateNumber`) on `DeliveryResponse.driver`
- **Current Behavior (`.docs/api/slice-4.md` §1 & §4.3):**
  - `GET /deliveries/driver-candidates` returns `{ driverId, fullName, avatarUrl, averageRating, trustScore, distanceMeters, vehicleType }`.
  - However, once a delivery is created, `DeliveryResponse.driver` (`DriverSummaryResponse`) only returns `{ id, fullName, avatarUrl, averageRating, trustScore }` without the assigned driver's active `vehicleType` (or `plateNumber`).
- **Frontend Impact:**
  On the shared Delivery Detail waybill page (`/deliveries/:id`), the sender, receiver, and admin can see the assigned courier's name, avatar, rating, and trust score, but cannot see what vehicle (`BIKE`, `MOTORBIKE`, `CAR`, `VAN`) or license plate to look out for at pickup/drop-off.
- **Requested Schema Enhancement (Optional for Slice 5/6):**
  Add `vehicleType: VehicleType | null` (and optionally `plateNumber: string | null`) to `DriverSummaryResponse` inside `DeliveryResponse`:
  ```json
  "driver": {
    "id": "...",
    "fullName": "Emmanuel Tchoua",
    "avatarUrl": "/users/<id>/avatar?v=a6cde6a9",
    "averageRating": 4.8,
    "trustScore": 92.0,
    "vehicleType": "MOTORBIKE",
    "plateNumber": "LT 824 EF"
  }
  ```
