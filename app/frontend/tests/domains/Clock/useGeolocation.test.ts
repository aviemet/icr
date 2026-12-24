import { describe, expect, it, vi } from "vitest"

import { captureCurrentPosition } from "@/domains/Clock/useGeolocation"

describe("captureCurrentPosition", () => {
	it("returns ok with coordinates when geolocation succeeds", async () => {
		const geolocation = {
			getCurrentPosition: vi.fn((success: PositionCallback) => {
				success({
					coords: {
						latitude: 37.8044,
						longitude: -122.2712,
						accuracy: 15,
					},
				} as GeolocationPosition)
			}),
		} as unknown as Geolocation

		const result = await captureCurrentPosition(geolocation)

		expect(result).toEqual({
			status: "ok",
			fix: { latitude: 37.8044, longitude: -122.2712, accuracyMeters: 15 },
		})
	})

	it("returns denied when permission is denied", async () => {
		const geolocation = {
			getCurrentPosition: vi.fn((_success: PositionCallback, error: PositionErrorCallback) => {
				error({
					code: 1,
					PERMISSION_DENIED: 1,
					POSITION_UNAVAILABLE: 2,
					TIMEOUT: 3,
					message: "denied",
				} as GeolocationPositionError)
			}),
		} as unknown as Geolocation

		const result = await captureCurrentPosition(geolocation)

		expect(result.status).toBe("denied")
	})

	it("returns timeout when geolocation times out", async () => {
		const geolocation = {
			getCurrentPosition: vi.fn((_success: PositionCallback, error: PositionErrorCallback) => {
				error({
					code: 3,
					PERMISSION_DENIED: 1,
					POSITION_UNAVAILABLE: 2,
					TIMEOUT: 3,
					message: "timeout",
				} as GeolocationPositionError)
			}),
		} as unknown as Geolocation

		const result = await captureCurrentPosition(geolocation)

		expect(result.status).toBe("timeout")
	})

	it("returns unavailable when geolocation is missing", async () => {
		const result = await captureCurrentPosition(undefined)

		expect(result.status).toBe("unavailable")
	})
})
