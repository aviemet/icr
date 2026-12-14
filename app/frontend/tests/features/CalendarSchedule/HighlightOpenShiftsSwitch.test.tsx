import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { HighlightOpenShiftsSwitch } from "@/features/CalendarSchedule"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

function renderSwitch({
	showOpenShifts,
	checked = false,
	onChange = vi.fn(),
}: {
	showOpenShifts: boolean
	checked?: boolean
	onChange?: (checked: boolean) => void
}) {
	return render(
		<MantineProvider theme={ theme }>
			<HighlightOpenShiftsSwitch
				showOpenShifts={ showOpenShifts }
				checked={ checked }
				onChange={ onChange }
			/>
		</MantineProvider>,
	)
}

describe("HighlightOpenShiftsSwitch", () => {
	beforeEach(() => {
		cleanup()
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: () => ({
				matches: false,
				addEventListener: vi.fn(),
				removeEventListener: vi.fn(),
			}),
		})
	})

	it("hides the highlight switch when open shifts are not shown", () => {
		renderSwitch({ showOpenShifts: false })

		expect(screen.queryByRole("switch")).not.toBeInTheDocument()
	})

	it("shows the highlight switch when open shifts are shown", () => {
		renderSwitch({ showOpenShifts: true })

		expect(screen.getByRole("switch")).toBeInTheDocument()
	})

	it("reports the new highlight state when the switch is toggled", () => {
		const onChange = vi.fn()
		renderSwitch({ showOpenShifts: true, checked: false, onChange })

		fireEvent.click(screen.getByRole("switch"))

		expect(onChange).toHaveBeenCalledWith(true)
	})
})
