import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ReportFilterForm } from "@/domains/Reports"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"
import { type ReportFilterConfig } from "@/types/ReportFilterConfig"

const inertia = vi.hoisted(() => ({
	post: vi.fn(),
	errors: {},
}))

vi.mock("@inertiajs/react", async importOriginal => ({
	...await importOriginal<typeof import("@inertiajs/react")>(),
	router: { post: inertia.post },
}))

vi.mock("@/lib/hooks", async importOriginal => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	usePageProps: () => ({ errors: inertia.errors }),
}))

const filterSchema: Record<string, ReportFilterConfig> = {
	within_days: { label: "Expiring within days", type: "integer", default: 30, min: 1, required: false },
	include_expired: { label: "Include expired", type: "boolean", default: true, required: false },
	dates: { label: "Dates", type: "date_range", default: { start: "2026-11-01", end: "2026-11-30" }, required: true },
	status: {
		label: "Status",
		type: "select",
		default: "employed",
		required: false,
		options: [{ value: "employed", label: "Employed" }, { value: "terminated", label: "Terminated" }],
	},
	pay_period: {
		label: "Pay period",
		type: "pay_period",
		default: "2026-11-16",
		required: true,
		options: [{ value: "2026-11-16", label: "Nov 16 - Nov 30" }],
	},
}

function buildReport(overrides: Partial<Schema.ReportDefinitionsShow> = {}): Schema.ReportDefinitionsShow {
	return {
		id: "definition-1",
		aggregator_keys: {},
		category: "people",
		column_labels: ["Employee"],
		columns: {},
		created_at: new Date("2026-01-01"),
		default_filters: {},
		description: "Credentials that are expiring",
		filter_schema: filterSchema,
		format: "xlsx",
		grouper_keys: {},
		mode: "list",
		name: "Employee Requirement Expiration",
		phi: false,
		resource_key: "employee_credential",
		slug: "employee-requirement-expiration",
		system: true,
		tabular: true,
		updated_at: new Date("2026-01-01"),
		...overrides,
	}
}

function renderForm(report: Schema.ReportDefinitionsShow) {
	return render(
		<MantineProvider theme={ theme } defaultColorScheme="light">
			<ReportFilterForm report={ report } />
		</MantineProvider>,
	)
}

describe("ReportFilterForm", () => {
	beforeEach(() => {
		cleanup()
		inertia.post.mockReset()
		inertia.errors = {}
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

	it("posts each filter in its typed shape along with the chosen format", async () => {
		const user = userEvent.setup()
		renderForm(buildReport())

		const withinDays = screen.getByRole("textbox", { name: "Expiring within days" })
		await user.clear(withinDays)
		await user.type(withinDays, "21")
		await user.click(screen.getByRole("switch", { name: "Include expired" }))
		await user.click(screen.getByText("CSV"))
		await user.click(screen.getByRole("button", { name: "Run Report" }))

		expect(inertia.post).toHaveBeenCalledWith(
			Routes.reportRequests(),
			{
				report_definition_id: "definition-1",
				report_request: {
					within_days: 21,
					include_expired: false,
					dates: { start: "2026-11-01", end: "2026-11-30" },
					status: "employed",
					pay_period: "2026-11-16",
					format: "csv",
				},
			},
			expect.objectContaining({ preserveScroll: true }),
		)
	})

	it("leaves the format out for reports that produce a fixed file type", async () => {
		const user = userEvent.setup()
		renderForm(buildReport({
			tabular: false,
			format: "pdf",
			filter_schema: { within_days: filterSchema.within_days },
		}))

		expect(screen.queryByText("CSV")).not.toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Run Report" }))

		expect(inertia.post).toHaveBeenCalledWith(
			Routes.reportRequests(),
			{ report_definition_id: "definition-1", report_request: { within_days: 30 } },
			expect.anything(),
		)
	})

	it("shows a server filter error on its field", () => {
		inertia.errors = { within_days: "must be at least 1" }
		renderForm(buildReport())

		expect(screen.getByText("must be at least 1")).toBeInTheDocument()
	})
})
