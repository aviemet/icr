import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { OnCallSettingsForm } from "@/domains/Settings/OnCall/OnCallSettingsForm"
import { type OnCallSettingsPanel, type OnCallSettingValues } from "@/domains/Settings/OnCall/settingsPanel"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			if(key === "views.on_call.settings.shared_phone") return "Shared On-Call Phone"
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@/components/Inputs/Dropdowns", () => ({
	JobTitlesMultiSelect: ({ label }: { label?: string }) => <div>{ label }</div>,
}))

const baseSettings: OnCallSettingValues = {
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

function renderForm(settings: OnCallSettingValues) {
	render(
		<MantineProvider theme={ theme }>
			<OnCallSettingsForm settings={ settings } panel={ panel } />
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

describe("OnCallSettingsForm", () => {
	it("asks for the shared number only when phone source is shared", () => {
		renderForm(baseSettings)
		expect(screen.getByText("Shared On-Call Phone")).toBeInTheDocument()
		cleanup()

		renderForm({ ...baseSettings, on_call_phone_mode: "employee" })
		expect(screen.queryByText("Shared On-Call Phone")).not.toBeInTheDocument()
	})

	it("offers the join requirements only while automatic adding is on", () => {
		renderForm(baseSettings)
		expect(screen.getByText("views.on_call.settings.auto_add.requirements")).toBeInTheDocument()
		cleanup()

		renderForm({ ...baseSettings, on_call_auto_add_members: false })
		expect(screen.queryByText("views.on_call.settings.auto_add.requirements")).not.toBeInTheDocument()
		expect(screen.getByRole("switch")).not.toBeChecked()
	})

	it("pre-fills the label and does not require it", async () => {
		renderForm({ ...baseSettings, on_call_label: "On-Call Emergency Contact" })

		const labelInput = screen.getByRole("textbox", { name: "views.on_call.settings.label" })
		await waitFor(() => {
			expect(labelInput).toHaveValue("On-Call Emergency Contact")
		})
		expect(labelInput).not.toBeRequired()
	})
})
