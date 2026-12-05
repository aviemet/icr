import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { ShiftPopoverContent } from "@/domains/Settings/OnCall/ShiftPopoverContent"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@/components/Calendar", () => ({
	useCalendarContext: () => ({ closePopover: vi.fn() }),
}))

vi.mock("@inertiajs/react", () => ({
	router: { delete: vi.fn() },
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
}))

const localizer = {
	format: (date: Date) => date.toISOString(),
}

const rotationPeriod: Schema.OnCallPeriod = {
	id: "period-rotation",
	source: "rotation",
	employee_id: "employee-1",
	employee_name: "Pok Clarke",
	employee_slug: "pok-clarke",
	employee_color: "#73a0f4",
	starts_at: "2026-12-07T08:00:00.000Z",
	ends_at: "2026-12-14T08:00:00.000Z",
}

const assignedPeriod: Schema.OnCallPeriod = {
	...rotationPeriod,
	id: "period-assigned",
	source: "override",
	override_id: "override-1",
	employee_id: "employee-2",
	employee_name: "Ashley Schoen",
	employee_slug: "ashley-schoen",
}

describe("ShiftPopoverContent", () => {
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

	it("offers restore rotation only on assigned shifts", () => {
		const { rerender } = render(
			<MantineProvider theme={ theme }>
				<ShiftPopoverContent
					localizer={ localizer }
					period={ assignedPeriod }
					eligibleEmployees={ [] }
				/>
			</MantineProvider>,
		)

		expect(screen.getByRole("button", { name: "views.on_call.settings.schedule.restore_rotation" })).toBeInTheDocument()
		expect(screen.getByText("views.on_call.settings.schedule.assigned_label")).toBeInTheDocument()

		rerender(
			<MantineProvider theme={ theme }>
				<ShiftPopoverContent
					localizer={ localizer }
					period={ rotationPeriod }
					eligibleEmployees={ [] }
				/>
			</MantineProvider>,
		)

		expect(screen.queryByRole("button", { name: "views.on_call.settings.schedule.restore_rotation" })).not.toBeInTheDocument()
	})
})
