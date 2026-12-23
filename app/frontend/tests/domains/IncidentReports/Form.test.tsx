import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { IncidentReportForm } from "@/domains/IncidentReports/Form"
import { theme } from "@/lib/theme"

vi.mock("@/components/Inputs/Dropdowns", () => ({
	CategoriesDropdown: () => <div data-testid="categories-dropdown" />,
	ClientsDropdown: () => <div data-testid="clients-dropdown" />,
	DoctorsDropdown: () => <div data-testid="doctors-dropdown" />,
	EmployeesDropdown: () => <div data-testid="employees-dropdown" />,
}))

vi.mock("@/components/Inputs/RichText", () => ({
	RichText: () => <div data-testid="rich-text" />,
}))

const baseReport: Schema.IncidentReportsFormData = {
	report_type: "sir",
	category_id: "",
	client_id: "",
	reported_by_id: "",
	reported_to_id: "",
	incident_types: [],
	aps_contacted: false,
	ccl_contacted: false,
	cps_contacted: false,
	dhs_contacted: false,
	family_notified: false,
	follow_up_required: false,
	ltco_contacted: false,
	other_agency_contacted: false,
	parent_guardian_contacted: false,
	pharmacy_notified: false,
	police_contacted: false,
	prescriber_notified: false,
	sir_form: {
		code: "rceb",
		revision: "3.19.26",
		type_groups: [],
		option_lists: {
			client_sex: [],
			certainty: [],
			perpetrator_relationship: [],
			location_kind: [],
		},
		agencies: [],
	},
}

describe("IncidentReportForm", () => {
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

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it("shows SIR sections by default and switches to FIR sections with conditional med-error fields", () => {
		render(
			<MantineProvider theme={ theme }>
				<IncidentReportForm
					to="/incident_reports"
					incident_report={ baseReport }
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("SIR Identity")).toBeInTheDocument()
		expect(screen.queryByText("Field Incident Details")).not.toBeInTheDocument()

		fireEvent.click(screen.getByRole("combobox", { name: "Report Type" }))
		fireEvent.click(screen.getByRole("option", { name: "Field Incident Report (FIR)" }))

		expect(screen.getByText("Field Incident Details")).toBeInTheDocument()
		expect(screen.queryByText("SIR Identity")).not.toBeInTheDocument()
		expect(screen.queryByText("Medication Error Details")).not.toBeInTheDocument()

		fireEvent.click(screen.getByRole("combobox", { name: "Field Incident Category" }))
		fireEvent.click(screen.getByRole("option", { name: "Medication Error" }))

		expect(screen.getByText("Medication Error Details")).toBeInTheDocument()
		expect(screen.getByLabelText("Medication Name")).toBeInTheDocument()
	})
})
