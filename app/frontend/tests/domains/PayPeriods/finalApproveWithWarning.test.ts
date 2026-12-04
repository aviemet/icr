import { beforeEach, describe, expect, it, vi } from "vitest"

import { finalApproveWithWarning } from "@/domains/PayPeriods/finalApproveWithWarning"
import { confirmBusyAction } from "@/features/ConfirmBusyAction/confirmBusyAction"

const post = vi.hoisted(() => vi.fn())

vi.mock("@inertiajs/react", () => ({ router: { post } }))
vi.mock("@/features/ConfirmBusyAction/confirmBusyAction", () => ({ confirmBusyAction: vi.fn() }))

const baseOptions = {
	modals: {} as never,
	timesheetId: "ts-1",
	title: "Warning",
	confirmLabel: "Approve anyway",
	cancelLabel: "Cancel",
	buildBody: () => "body",
}

describe("finalApproveWithWarning", () => {
	beforeEach(() => {
		post.mockClear()
		vi.mocked(confirmBusyAction).mockClear()
	})

	it("approves immediately when every shift is reviewed", () => {
		finalApproveWithWarning({ ...baseOptions, unreviewedShifts: [] })

		expect(post).toHaveBeenCalledTimes(1)
		expect(post.mock.calls[0][0]).toContain("ts-1")
		expect(confirmBusyAction).not.toHaveBeenCalled()
	})

	it("asks for confirmation before approving and posts only after it is confirmed", async () => {
		const unreviewedShifts = [{ id: "s-1", client_names: ["Ada"] }]
		const buildBody = vi.fn(() => "body")

		finalApproveWithWarning({ ...baseOptions, unreviewedShifts, buildBody })

		expect(post).not.toHaveBeenCalled()
		expect(buildBody).toHaveBeenCalledWith(unreviewedShifts)

		const { run } = vi.mocked(confirmBusyAction).mock.calls[0][0]
		await run()

		expect(post).toHaveBeenCalledTimes(1)
		expect(post.mock.calls[0][0]).toContain("ts-1")
	})
})
