import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { MissedVisitCard } from "@/domains/Clock/MissedVisitCard"
import { i18n } from "@/lib/i18n"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", async importOriginal => ({
	...(await importOriginal<typeof import("@inertiajs/react")>()),
	router: { post: vi.fn() },
}))

const label = (key: string) => i18n.t(`views.evv.missed.${key}`)

function openForm(enteredBy: "employee" | "reviewer") {
	render(
		<MantineProvider theme={ theme }>
			<MissedVisitCard
				visit={ {
					id: "shift-1",
					starts_at: "2026-11-20T17:00:00.000Z",
					ends_at: "2026-11-20T21:00:00.000Z",
					service_type_name: "Regular",
					employee_name: "Sam Lee",
					client_names: ["Maria Santos"],
				} }
				revisionReasons={ ["Forgot to clock in"] }
				enteredBy={ enteredBy }
			/>
		</MantineProvider>,
	)
	fireEvent.click(screen.getByRole("button", { name: label("add_times") }))
}

function chooseReason() {
	fireEvent.click(screen.getByLabelText(label("reason"), { selector: "input" }))
	fireEvent.click(screen.getByText("Forgot to clock in"))
}

describe("MissedVisitCard", () => {
	beforeEach(() => vi.mocked(router.post).mockClear())
	afterEach(cleanup)

	it("sends the employee's times as absolute instants, once a reason is chosen", () => {
		openForm("employee")
		const submit = screen.getByRole("button", { name: label("submit") })
		expect(submit).toBeDisabled()

		fireEvent.change(screen.getByLabelText(label("actual_end")), { target: { value: "2026-11-20T12:30" } })
		fireEvent.change(screen.getByLabelText(label("note")), { target: { value: " Phone died " } })
		chooseReason()
		fireEvent.click(submit)

		expect(vi.mocked(router.post).mock.calls[0].slice(0, 2)).toEqual(["/clock/shifts/shift-1/missed_visit", {
			starts_at: "2026-11-20T17:00:00.000Z",
			ends_at: new Date("2026-11-20T12:30").toISOString(),
			revision_reason_code: "Forgot to clock in",
			note: "Phone died",
		}])
	})

	it("saves a reviewer's times to the review route", () => {
		openForm("reviewer")
		chooseReason()
		fireEvent.click(screen.getByRole("button", { name: label("save") }))

		expect(vi.mocked(router.post).mock.calls[0][0]).toBe("/evv/shifts/shift-1/entry")
	})
})
