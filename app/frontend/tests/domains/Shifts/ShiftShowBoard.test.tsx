import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ShiftShowBoard, type ShiftShowDetails } from "@/domains/Shifts/ShiftShowBoard"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

function baseShift(overrides: Partial<ShiftShowDetails> = {}): ShiftShowDetails {
	return {
		id: "shift-1",
		starts_at: "2026-11-21T09:00:00Z",
		ends_at: "2026-11-21T17:00:00Z",
		duration_hours: 8,
		service_type_name: "Personal Care",
		employee_name: "Jane Attendant",
		employee_slug: "jane-attendant",
		support_contact_name: null,
		clients: [{ id: "client-1", name: "Alex Client", slug: "alex-client" }],
		pay_period_slug: "2026-11-16",
		pay_period_starts_at: "2026-11-16T00:00:00Z",
		pay_period_ends_at: "2026-11-30T23:59:59Z",
		pay_period_access: null,
		approved: false,
		ihss: false,
		mileage: null,
		...overrides,
	}
}

function renderBoard(shift: ShiftShowDetails) {
	return render(
		<MantineProvider theme={ theme }>
			<ShiftShowBoard
				shift={ shift }
				shiftNotes={ [] }
				notesAllowed={ false }
				incidents={ [] }
				hospitalVisits={ [] }
				overlappingEvents={ [] }
			/>
		</MantineProvider>,
	)
}

describe("ShiftShowBoard pay period link", () => {
	beforeEach(() => {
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

	afterEach(() => {
		cleanup()
	})

	it("links to the pay period page when pay_period_access is period", () => {
		renderBoard(baseShift({ pay_period_access: "period" }))

		const link = screen.getByRole("link", { name: /views\.shifts\.show\.pay_period/i })
		expect(link).toHaveAttribute("href", Routes.period("2026-11-16"))
	})

	it("links to the employee review page when pay_period_access is employee_review", () => {
		renderBoard(baseShift({ pay_period_access: "employee_review" }))

		const link = screen.getByRole("link", { name: /views\.shifts\.show\.pay_period/i })
		expect(link).toHaveAttribute("href", Routes.periodEmployeeReview("2026-11-16", "jane-attendant"))
	})

	it("renders plain text with no link when pay_period_access is null", () => {
		renderBoard(baseShift({ pay_period_access: null }))

		expect(screen.getByText("views.shifts.show.pay_period")).toBeInTheDocument()
		expect(screen.queryByRole("link", { name: /views\.shifts\.show\.pay_period/i })).toBeNull()
	})
})
