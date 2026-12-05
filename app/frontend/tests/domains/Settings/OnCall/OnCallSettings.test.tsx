import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { OnCallSettings } from "@/domains/Settings/OnCall/OnCallSettings"
import { type OnCallSettingsPanel, type OnCallSettingValues } from "@/domains/Settings/OnCall/settingsPanel"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@/components/Inputs/Dropdowns", () => ({
	JobTitlesMultiSelect: ({ label }: { label?: string }) => <div>{ label }</div>,
}))

vi.mock("@/domains/Settings/OnCall/OnCallScheduleCalendar", () => ({
	OnCallScheduleCalendar: () => <div>calendar</div>,
}))

const settings: OnCallSettingValues = {
	on_call_enabled: true,
	on_call_label: "E-Pager",
	on_call_job_title_ids: [],
	on_call_rotation_starts_on: "2026-11-30",
	on_call_duration_days: 7,
	on_call_handoff_time: "00:00",
	on_call_phone_mode: "shared",
	on_call_shared_phone: "555-010-0199",
	on_call_auto_add_members: true,
	on_call_requirement_ids: [],
}

const panel: OnCallSettingsPanel = {
	enabled: true,
	current: null,
	members: [],
	eligible_employees: [],
	periods: [],
	requirements: [{ id: "requirement-1", name: "CPR" }],
}

function renderSettings(values: OnCallSettingValues, currentPanel: OnCallSettingsPanel = panel) {
	render(
		<MantineProvider theme={ theme }>
			<OnCallSettings settings={ values } panel={ currentPanel } />
		</MantineProvider>,
	)
}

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

describe("OnCallSettings", () => {
	it("shows the title card with its switch and nothing else while on-call is off", () => {
		renderSettings({ ...settings, on_call_enabled: false })

		expect(screen.getByText("views.on_call.settings.title")).toBeInTheDocument()
		expect(screen.getByRole("switch")).not.toBeChecked()
		expect(screen.queryByText("views.on_call.settings.schedule.title")).not.toBeInTheDocument()
		expect(screen.queryByText("views.on_call.settings.sections.name.title")).not.toBeInTheDocument()
		expect(screen.queryByText("views.on_call.settings.save")).not.toBeInTheDocument()
	})

	it("shows the shifts calendar panel before the settings form panel while on-call is on", () => {
		renderSettings(settings)

		const calendarTitle = screen.getByText("views.on_call.settings.schedule.title")
		const nameTitle = screen.getByText("views.on_call.settings.sections.name.title")

		expect(screen.getAllByRole("switch")[0]).toBeChecked()
		expect(calendarTitle.compareDocumentPosition(nameTitle) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
	})

	it("lists the current holder beside the shifts calendar", () => {
		renderSettings(settings, {
			...panel,
			current: {
				employee_name: "Pat Alpha",
				employee_slug: "pat-alpha",
				label: "E-Pager",
				overridden: false,
				phone: "555-010-0199",
				starts_at: "2026-11-30T00:00:00-08:00",
				ends_at: "2026-12-07T00:00:00-08:00",
			},
		})

		expect(screen.getByRole("link", { name: "Pat Alpha" })).toBeInTheDocument()
	})

	it("says nobody is on call when no shift covers now", () => {
		renderSettings(settings)

		expect(screen.getByText("views.on_call.settings.current.none")).toBeInTheDocument()
	})
})
