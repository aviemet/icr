import { router } from "@inertiajs/react"
import { renderHook } from "@testing-library/react"
import dayjs from "dayjs"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { useOffboardSubmit } from "@/domains/Employees/StatusChange/useOffboardSubmit"

const openConfirmModal = vi.hoisted(() => vi.fn())

vi.mock("@mantine/modals", () => ({ useModals: () => ({ openConfirmModal }) }))

type PutHandlers = { onSuccess: () => void, onError: () => void }

const put = vi.spyOn(router, "put")

const sentPayload = () => (put.mock.calls.at(-1)![1] as { employee: Record<string, unknown> }).employee

describe("useOffboardSubmit", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"] })
		vi.setSystemTime(new Date(2026, 10, 9, 12, 0))
		put.mockReset()
		put.mockImplementation((_url, _data, options) => {
			(options as PutHandlers).onSuccess()
		})
		openConfirmModal.mockReset()
	})

	afterEach(() => {
		vi.useRealTimers()
	})

	const submit = (employee: Record<string, unknown>) => {
		const { result } = renderHook(() => useOffboardSubmit("ada-lovelace"))
		return result.current({ employee: { event: "terminate", ...employee } })
	}

	it("terminates immediately when the last day is in the past", async () => {
		await submit({ inactive_at: dayjs().subtract(2, "day").format("YYYY-MM-DD") })

		expect(put.mock.calls[0][0]).toContain("ada-lovelace")
		expect(sentPayload().terminate_immediately).toBe(true)
		expect(openConfirmModal).not.toHaveBeenCalled()
	})

	it("schedules the termination when the last day is in the future", async () => {
		await submit({ inactive_at: dayjs().add(3, "day").format("YYYY-MM-DD") })

		expect(sentPayload().terminate_immediately).toBe(false)
		expect(openConfirmModal).not.toHaveBeenCalled()
	})

	it("terminates immediately when no date is given", async () => {
		await submit({})

		expect(sentPayload().terminate_immediately).toBe(true)
	})

	it("asks before choosing when the last day is today at a later time, and terminates now on confirm", async () => {
		const pending = submit({ inactive_at: dayjs().format("YYYY-MM-DD"), inactive_at_time: "18:00" })

		expect(put).not.toHaveBeenCalled()
		openConfirmModal.mock.calls[0][0].onConfirm()
		await pending

		expect(sentPayload().terminate_immediately).toBe(true)
	})

	it("schedules instead when the modal is cancelled", async () => {
		const pending = submit({ inactive_at: dayjs().format("YYYY-MM-DD"), inactive_at_time: "18:00" })

		openConfirmModal.mock.calls[0][0].onCancel()
		await pending

		expect(sentPayload().terminate_immediately).toBe(false)
	})

	it("does not ask when today's time has already passed", async () => {
		await submit({ inactive_at: dayjs().format("YYYY-MM-DD"), inactive_at_time: "08:00" })

		expect(openConfirmModal).not.toHaveBeenCalled()
		expect(sentPayload().terminate_immediately).toBe(true)
	})

	it("rejects when the server refuses the update", async () => {
		put.mockImplementation((_url, _data, options) => {
			(options as PutHandlers).onError()
		})

		await expect(submit({ inactive_at: dayjs().subtract(1, "day").format("YYYY-MM-DD") })).rejects.toThrow("Failed to update employee status")
	})
})
