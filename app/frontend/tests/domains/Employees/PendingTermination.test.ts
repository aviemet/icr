import dayjs from "dayjs"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { cancelPendingTermination } from "@/domains/Employees/PendingTermination/cancelPendingTermination"
import { isPendingTermination } from "@/domains/Employees/PendingTermination/isPendingTermination"
import { confirmBusyAction } from "@/features"

const destroy = vi.hoisted(() => vi.fn())

vi.mock("@inertiajs/react", () => ({ router: { delete: destroy } }))
vi.mock("@/features", () => ({ confirmBusyAction: vi.fn() }))

describe("isPendingTermination", () => {
	it("is true for an employed person whose inactive date is in the future", () => {
		expect(isPendingTermination({ status: "employed", inactive_at: dayjs().add(3, "day").toISOString() })).toBe(true)
	})

	it("is false once the inactive date has passed", () => {
		expect(isPendingTermination({ status: "employed", inactive_at: dayjs().subtract(1, "day").toISOString() })).toBe(false)
	})

	it("is false without an inactive date", () => {
		expect(isPendingTermination({ status: "employed" })).toBe(false)
		expect(isPendingTermination({ status: "employed", inactive_at: null })).toBe(false)
		expect(isPendingTermination({ status: "employed", inactive_at: "" })).toBe(false)
	})

	it("is false for anyone who is not employed", () => {
		expect(isPendingTermination({ status: "terminated", inactive_at: dayjs().add(3, "day").toISOString() })).toBe(false)
	})
})

describe("cancelPendingTermination", () => {
	beforeEach(() => {
		destroy.mockReset()
		vi.mocked(confirmBusyAction).mockReset()
	})

	it("issues the delete only when the modal action runs and resolves on success", async () => {
		destroy.mockImplementation((_url: string, handlers: { onSuccess: () => void }) => handlers.onSuccess())

		cancelPendingTermination({ modals: {} as never, employeeSlug: "ada-lovelace", employeeName: "Ada" })

		expect(destroy).not.toHaveBeenCalled()

		const { run } = vi.mocked(confirmBusyAction).mock.calls[0][0]
		await expect(run()).resolves.toBeUndefined()

		expect(destroy.mock.calls[0][0]).toContain("ada-lovelace")
	})

	it("rejects when the server responds with an error", async () => {
		destroy.mockImplementation((_url: string, handlers: { onError: () => void }) => handlers.onError())

		cancelPendingTermination({ modals: {} as never, employeeSlug: "ada-lovelace", employeeName: "Ada" })

		const { run } = vi.mocked(confirmBusyAction).mock.calls[0][0]
		await expect(run()).rejects.toThrow("Failed to cancel pending termination")
	})
})
