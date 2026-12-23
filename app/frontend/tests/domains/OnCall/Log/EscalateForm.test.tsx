import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EscalateForm } from "@/domains/OnCall/Log/EscalateForm"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => {
			if(key === "views.on_call.log.escalate.client") return "Client Picker"
			if(key === "views.on_call.log.escalate.submit") return "Escalate To Incident Report"
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@/components/Inputs/Dropdowns", () => ({
	ClientsDropdown: ({ label }: { label?: string }) => <div>{ label }</div>,
	EmployeesDropdown: ({ label }: { label?: string }) => <div data-testid="employees-dropdown">{ label }</div>,
}))

vi.mock("@/components/Inputs", async () => {
	const actual = await vi.importActual<typeof import("@/components/Inputs")>("@/components/Inputs")
	return {
		...actual,
		Select: ({
			label,
			options = [],
		}: {
			label?: string
			options?: { value: string, label: string }[]
		}) => (
			<div>
				<div>{ label }</div>
				{ options.map(option => (
					<div key={ option.value }>{ option.label }</div>
				)) }
			</div>
		),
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
		summary: "Client fell",
		updated_at: "2026-12-02T09:05:00-08:00",
		...overrides,
	}
}

const eligibleOptions = [
	{ value: "emp-1", label: "Eligible Facilitator" },
]

function renderForm(logEntry: Schema.OnCallLogEntry) {
	render(
		<MantineProvider theme={ theme }>
			<EscalateForm
				logEntry={ logEntry }
				reportedToEmployeeOptions={ eligibleOptions }
			/>
		</MantineProvider>,
	)
}

describe("EscalateForm", () => {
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

	it("asks for a client when the call has none", () => {
		renderForm(baseLogEntry({ client_ids: [], client_names: [] }))

		expect(screen.getByText("Client Picker")).toBeInTheDocument()
	})

	it("uses the sole client already on the call without asking again", () => {
		renderForm(baseLogEntry({ client_ids: ["client-1"], client_names: ["Client One"] }))

		expect(screen.queryByText("Client Picker")).not.toBeInTheDocument()
	})

	it("asks which client to escalate when the call has multiple clients", () => {
		renderForm(baseLogEntry({
			client_ids: ["client-1", "client-2"],
			client_names: ["Client One", "Client Two"],
		}))

		expect(screen.getByText("Client Picker")).toBeInTheDocument()
		expect(screen.getByText("Client One")).toBeInTheDocument()
		expect(screen.getByText("Client Two")).toBeInTheDocument()
	})

	it("offers only the eligible reported-to options from the page props", () => {
		renderForm(baseLogEntry({ client_ids: ["client-1"], client_names: ["Client One"] }))

		expect(screen.queryByTestId("employees-dropdown")).not.toBeInTheDocument()
	})
})
