import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ExplanationModal, type ScheduleGapAlert } from "@/features/ScheduleAlerts"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, unknown>) => {
			if(key === "views.schedule_alerts.gap_summary") {
				return `gap ${options?.minutes}`
			}
			if(key === "views.schedule_alerts.overtime_summary") {
				return `ot ${options?.overtime}`
			}
			return key
		},
	}),
}))

const gapAlert: ScheduleGapAlert = {
	kind: "gap",
	gap_minutes: 15,
	neighbor_starts_at: "2026-11-16T09:00:00Z",
	neighbor_ends_at: "2026-11-16T17:00:00Z",
	neighbor_client_names: ["Casey"],
	position: "previous",
}

describe("ExplanationModal", () => {
	beforeEach(() => {
		cleanup()
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: () => ({
				matches: false,
				media: "",
				onchange: null,
				addListener: () => {},
				removeListener: () => {},
				addEventListener: () => {},
				removeEventListener: () => {},
				dispatchEvent: () => false,
			}),
		})
	})

	it("confirms a gap alert without an explanation", async () => {
		const onConfirm = vi.fn()

		render(
			<MantineProvider theme={ theme }>
				<ExplanationModal
					opened={ true }
					alerts={ [gapAlert] }
					onConfirm={ onConfirm }
					onCancel={ vi.fn() }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("gap 15")).toBeInTheDocument()
		expect(screen.queryByLabelText(/views\.schedule_alerts\.explanation_label/)).not.toBeInTheDocument()
		await userEvent.click(screen.getByRole("button", { name: "views.schedule_alerts.confirm_without_explanation" }))

		expect(onConfirm).toHaveBeenCalledWith("")
	})

	it("requires an explanation before confirming overtime", async () => {
		const onConfirm = vi.fn()

		render(
			<MantineProvider theme={ theme }>
				<ExplanationModal
					opened={ true }
					alerts={ [{
						kind: "overtime",
						overtime_hours: 2,
						double_time_hours: 0,
						baseline_overtime_hours: 0,
						baseline_double_time_hours: 0,
						explanation: {
							policy: "standard",
							pay_period_starts_on: "2026-11-16",
							pay_period_ends_on: "2026-11-30",
							period_hours_before: 8,
							period_hours_after: 12,
							counted_hours_before: 8,
							counted_hours_after: 12,
							triggers: [],
						},
					}] }
					onConfirm={ onConfirm }
					onCancel={ vi.fn() }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("ot 2")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "views.schedule_alerts.confirm" })).toBeDisabled()

		await userEvent.type(
			screen.getByLabelText(/views\.schedule_alerts\.explanation_label/),
			"Client requested this attendant",
		)
		await userEvent.click(screen.getByRole("button", { name: "views.schedule_alerts.confirm" }))

		expect(onConfirm).toHaveBeenCalledWith("Client requested this attendant")
	})

	describe("dismissal", () => {
		function renderModal() {
			const onCancel = vi.fn()
			render(
				<MantineProvider theme={ theme }>
					<ExplanationModal
						opened={ true }
						alerts={ [gapAlert] }
						onConfirm={ vi.fn() }
						onCancel={ onCancel }
					/>
				</MantineProvider>,
			)
			return onCancel
		}

		it("ignores overlay clicks and Escape", async () => {
			const onCancel = renderModal()
			const overlay = document.querySelector(".mantine-Modal-overlay")
			expect(overlay).not.toBeNull()

			await userEvent.click(overlay as Element)
			await userEvent.keyboard("{Escape}")

			expect(onCancel).not.toHaveBeenCalled()
		})

		it("cancels from the close icon and the cancel button", async () => {
			const onCancel = renderModal()

			await userEvent.click(document.querySelector(".mantine-Modal-close") as Element)
			expect(onCancel).toHaveBeenCalledTimes(1)

			await userEvent.click(screen.getByRole("button", { name: "views.schedule_alerts.cancel" }))
			expect(onCancel).toHaveBeenCalledTimes(2)
		})

		it("marks its root so the hosting calendar popover stays open", () => {
			renderModal()
			const root = document.querySelector("[data-calendar-popover-keep-open]")

			expect(root).not.toBeNull()
			expect(root?.contains(document.querySelector(".mantine-Modal-overlay"))).toBe(true)
			expect(root?.contains(screen.getByRole("button", { name: "views.schedule_alerts.cancel" }))).toBe(true)
		})
	})
})
