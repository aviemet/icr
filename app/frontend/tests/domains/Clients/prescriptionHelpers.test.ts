import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { isActivePrescription } from "@/domains/Clients/Medical/prescriptionHelpers"

const prescription = (starts_at: string | null, ends_at: string | null) =>
	({ starts_at, ends_at }) as unknown as Schema.PrescriptionsPersisted

describe("isActivePrescription", () => {
	beforeEach(() => {
		vi.useFakeTimers()
		vi.setSystemTime(new Date(2026, 5, 15, 14, 0))
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	it("is active with no dates", () => {
		expect(isActivePrescription(prescription(null, null))).toBe(true)
	})

	it("is active when started and not yet ended", () => {
		expect(isActivePrescription(prescription("2026-06-01T00:00:00", "2026-07-01T00:00:00"))).toBe(true)
	})

	it("is inactive before its start date", () => {
		expect(isActivePrescription(prescription("2026-06-20T00:00:00", null))).toBe(false)
	})

	it("is inactive after its end date but active on the end date itself", () => {
		expect(isActivePrescription(prescription(null, "2026-06-10T00:00:00"))).toBe(false)
		expect(isActivePrescription(prescription(null, "2026-06-15T00:00:00"))).toBe(true)
	})
})
