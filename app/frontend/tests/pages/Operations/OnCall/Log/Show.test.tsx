import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { theme } from "@/lib/theme"
import OnCallLogShow from "@/pages/Operations/OnCall/Log/Show"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			const labels: Record<string, string> = {
				"views.on_call.log.show.title": "E-Pager Call",
				"views.on_call.log.show.description": "After-hours E-Pager call details.",
				"views.on_call.log.show.details": "Call Details",
				"views.on_call.log.index.title": "E-Pager Log",
				"views.on_call.log.form.occurred_at": "Call Time",
				"views.on_call.log.form.caller_name": "Caller Name",
				"views.on_call.log.form.summary": "Summary",
				"views.on_call.log.form.action_taken": "Action Taken",
				"views.on_call.log.columns.holder": "On-call holder",
				"views.on_call.log.columns.client": "Client",
				"views.on_call.log.escalate.button": "Escalate",
				"views.on_call.log.escalate.title": "Escalate",
				"views.on_call.log.escalate.reported_to": "Reported To",
				"views.on_call.log.escalate.submit": "Escalate To Incident Report",
				"views.on_call.log.escalated": "Escalated",
				"views.on_call.log.history.view": "View Edit History",
				"views.on_call.log.history.title": "Edit History",
				"views.on_call.log.history.empty": "No edits yet.",
			}
			return labels[key] ?? key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Head: ({ children }: { children?: React.ReactNode }) => <>{ children }</>,
	router: { visit: vi.fn() },
}))

vi.mock("@/components", async () => {
	const actual = await vi.importActual<typeof import("@/components")>("@/components")
	return {
		...actual,
		Page: ({ children }: { children?: React.ReactNode }) => <div data-testid="page">{ children }</div>,
	}
})

vi.mock("@/lib", async () => {
	const actual = await vi.importActual<typeof import("@/lib")>("@/lib")
	return {
		...actual,
		Routes: {
			...actual.Routes,
			onCallLogEntries: () => "/on_call/log",
			onCallLogEntry: (id: string) => `/on_call/log/${id}`,
			editOnCallLogEntry: (id: string) => `/on_call/log/${id}/edit`,
			escalateOnCallLogEntry: (id: string) => `/on_call/log/${id}/escalate`,
			incidentReport: (id: string) => `/incident_reports/${id}`,
		},
	}
})

function baseLogEntry(overrides: Partial<Schema.OnCallLogEntry> = {}): Schema.OnCallLogEntry {
	return {
		id: "entry-1",
		caller_name: "Attendant Jones",
		client_ids: [],
		client_names: [],
		created_at: "2026-12-02T09:00:00-08:00",
		escalated: false,
		holder_name: "Alpha Holder",
		occurred_at: "2026-12-02T09:00:00-08:00",
		on_call_period_id: "period-1",
		summary: "<p>Client fell</p>",
		updated_at: "2026-12-02T09:05:00-08:00",
		...overrides,
	}
}

function renderShow(props: Partial<React.ComponentProps<typeof OnCallLogShow>> = {}) {
	return render(
		<MantineProvider theme={ theme }>
			<OnCallLogShow
				log_entry={ baseLogEntry() }
				history={ [] }
				reported_to_employee_options={ [{ value: "emp-1", label: "Eligible Facilitator" }] }
				can_update={ true }
				can_escalate={ true }
				{ ...props }
			/>
		</MantineProvider>,
	)
}

describe("OnCall Log Show", () => {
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

	it("exposes edit, escalate, and history behind the view control", async () => {
		renderShow()

		expect(screen.getByLabelText("Edit E-Pager Call")).toHaveAttribute("href", "/on_call/log/entry-1/edit")
		expect(screen.getByRole("button", { name: "Escalate" })).toBeInTheDocument()
		expect(screen.queryByText("No edits yet.")).not.toBeInTheDocument()

		await userEvent.click(screen.getByRole("button", { name: "View Edit History" }))

		expect(await screen.findByText("No edits yet.")).toBeInTheDocument()
	})

	it("shows the escalated badge when an incident report already exists", () => {
		renderShow({
			log_entry: baseLogEntry({
				escalated: true,
				incident_report_id: "ir-1",
			}),
			can_escalate: true,
		})

		expect(screen.getByText("Escalated")).toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Escalate" })).not.toBeInTheDocument()
	})
})
