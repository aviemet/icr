import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import dayjs from "dayjs"
import { http, HttpResponse } from "msw"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Button } from "@/components"
import { ApplyTemplateModal } from "@/domains/Clients/ShiftTemplates/ApplyTemplateModal"
import { templateMonthWeeks, weekStartKey } from "@/domains/Clients/ShiftTemplates/applyWeeks"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"
import { server } from "@/tests/helpers/mockServer"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, string | number>) => {
			if(key === "views.shift_templates.apply.week_of") {
				return `${options?.start} - ${options?.end}`
			}
			if(key === "views.schedule_alerts.template_employee_overtime") {
				return `${options?.name}: adds ${options?.overtime} overtime hours and ${options?.doubleTime} double-time hours`
			}
			return key
		},
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
	router: {
		post: vi.fn(),
	},
}))

vi.mock("@/lib/hooks", async (importOriginal) => {
	const actual = await importOriginal<typeof import("@/lib/hooks")>()
	return {
		...actual,
		usePageProps: () => ({ settings: { first_day_of_week: 0 } }),
	}
})

const template: Schema.ShiftTemplatesIndex = {
	id: "template-1",
	client_id: "client-1",
	created_at: new Date("2030-01-01"),
	updated_at: new Date("2030-01-01"),
	entries_count: 1,
	name: "Weekdays",
	shift_template_entries: [],
}

function renderModal(clients: Array<{
	slug: string
	name: string
	templates: Schema.ShiftTemplatesIndex[]
	householdSlug?: string
}> = [{
	slug: "maria-santos",
	name: "Maria Santos",
	templates: [template],
}]) {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	})

	return {
		queryClient,
		...render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<QueryClientProvider client={ queryClient }>
					<ApplyTemplateModal
						canApply
						clients={ clients }
						trigger={ <Button>Open Apply</Button> }
					/>
				</QueryClientProvider>
			</MantineProvider>,
		),
	}
}

describe("ApplyTemplateModal", () => {
	beforeEach(() => {
		cleanup()
		vi.mocked(router.post).mockClear()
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

	it("locks weeks that already have shifts and applies an empty week", async () => {
		const weeks = templateMonthWeeks(dayjs().startOf("month").toDate(), 0)
		const occupiedWeek = weeks.find(week => week.some(day => dayjs(day).month() === dayjs().month()))
		const emptyWeek = weeks.find(week => (
			weekStartKey(week[0], 0) !== weekStartKey(occupiedWeek?.[0] ?? week[0], 0)
			&& week.some(day => dayjs(day).month() === dayjs().month())
		))
		if(!occupiedWeek || !emptyWeek) throw new Error("Need two in-month template weeks")

		const occupiedDay = occupiedWeek.find(day => dayjs(day).month() === dayjs().month()) ?? occupiedWeek[0]
		server.use(http.get(/\/api\/clients\/maria-santos\/schedule/, () => HttpResponse.json([
			{
				id: "event-1",
				starts_at: dayjs(occupiedDay).hour(9).toISOString(),
				ends_at: dayjs(occupiedDay).hour(11).toISOString(),
				shift: { id: "shift-1", calendar_event_id: "event-1", service_type_id: "st-1" },
			},
		])))

		const { queryClient } = renderModal()
		const invalidate = vi.spyOn(queryClient, "invalidateQueries")
		fireEvent.click(screen.getByRole("button", { name: "Open Apply" }))
		expect(await screen.findByRole("dialog")).toBeInTheDocument()

		const occupiedLabel = `${dayjs(occupiedWeek[0]).format("MMM D")} - ${dayjs(occupiedWeek[6]).format("MMM D")}`
		const emptyLabel = `${dayjs(emptyWeek[0]).format("MMM D")} - ${dayjs(emptyWeek[6]).format("MMM D")}`

		await waitFor(() => {
			expect(screen.getByRole("button", { name: new RegExp(emptyLabel) })).toHaveAttribute("aria-disabled", "false")
			expect(screen.getByRole("button", { name: new RegExp(occupiedLabel) })).toHaveAttribute("aria-disabled", "true")
		})

		fireEvent.click(screen.getByRole("button", { name: new RegExp(occupiedLabel) }))
		expect(screen.getByRole("button", { name: "views.shift_templates.apply.confirm" })).toBeDisabled()

		fireEvent.click(screen.getByRole("button", { name: new RegExp(emptyLabel) }))
		await waitFor(() => {
			expect(screen.getByRole("button", { name: "views.shift_templates.apply.confirm" })).toBeEnabled()
		})
		fireEvent.click(screen.getByRole("button", { name: "views.shift_templates.apply.confirm" }))

		expect(router.post).toHaveBeenCalledWith(
			Routes.applyClientShiftTemplate("maria-santos", "template-1"),
			{
				week_starts: [weekStartKey(emptyWeek[0], 0)],
				scheduling_explanation: undefined,
			},
			expect.any(Object),
		)

		const visit = vi.mocked(router.post).mock.calls[0]?.[2]
		visit?.onSuccess?.({} as never)
		expect(invalidate).toHaveBeenCalledWith({ queryKey: ["clients/maria-santos/schedule"] })
	})

	it("shows overtime from the apply preview and requires an explanation before applying", async () => {
		const weeks = templateMonthWeeks(dayjs().startOf("month").toDate(), 0)
		const emptyWeek = weeks.find(week => week.some(day => dayjs(day).month() === dayjs().month()))
		if(!emptyWeek) throw new Error("Need an in-month template week")

		server.use(
			http.get(/\/api\/clients\/maria-santos\/schedule/, () => HttpResponse.json([])),
			http.post(/\/clients\/.+\/shift_templates\/.+\/preview/, () => HttpResponse.json({
				requires_explanation: true,
				alerts: [{
					kind: "overtime",
					employee_id: "employee-1",
					employee_name: "Corina Swift",
					overtime_hours: 2,
					double_time_hours: 0,
					baseline_overtime_hours: 0,
					baseline_double_time_hours: 0,
					explanation: {
						policy: "standard",
						pay_period_starts_on: "2030-01-01",
						pay_period_ends_on: "2030-01-15",
						period_hours_before: 0,
						period_hours_after: 10,
						counted_hours_before: 0,
						counted_hours_after: 10,
						triggers: [{
							rule: "daily",
							date: "2030-01-07",
							threshold: 8,
							hours_before: 0,
							hours_after: 10,
							overtime_hours: 2,
							double_time_hours: 0,
						}],
					},
				}],
			})),
		)

		renderModal()
		fireEvent.click(screen.getByRole("button", { name: "Open Apply" }))
		expect(await screen.findByRole("dialog")).toBeInTheDocument()

		const emptyLabel = `${dayjs(emptyWeek[0]).format("MMM D")} - ${dayjs(emptyWeek[6]).format("MMM D")}`
		await waitFor(() => {
			expect(screen.getByRole("button", { name: new RegExp(emptyLabel) })).toHaveAttribute("aria-disabled", "false")
		})
		fireEvent.click(screen.getByRole("button", { name: new RegExp(emptyLabel) }))

		expect(await screen.findByText("Corina Swift: adds 2 overtime hours and 0 double-time hours")).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "views.shift_templates.apply.confirm" })).toBeDisabled()

		fireEvent.change(
			screen.getByLabelText(/views\.schedule_alerts\.template_explanation_label/),
			{ target: { value: "Hospital coverage" } },
		)
		expect(screen.getByRole("button", { name: "views.shift_templates.apply.confirm" })).toBeEnabled()
		fireEvent.click(screen.getByRole("button", { name: "views.shift_templates.apply.confirm" }))

		expect(router.post).toHaveBeenCalledWith(
			Routes.applyClientShiftTemplate("maria-santos", "template-1"),
			{
				week_starts: [weekStartKey(emptyWeek[0], 0)],
				scheduling_explanation: "Hospital coverage",
			},
			expect.any(Object),
		)
	})

	it("refreshes the household schedule after a successful apply", async () => {
		const weeks = templateMonthWeeks(dayjs().startOf("month").toDate(), 0)
		const emptyWeek = weeks.find(week => week.some(day => dayjs(day).month() === dayjs().month()))
		if(!emptyWeek) throw new Error("Need an in-month template week")

		server.use(
			http.get(/\/api\/households\/test-household\/schedule/, () => HttpResponse.json([])),
			http.post(/\/households\/.+\/shift_templates\/.+\/preview/, () => HttpResponse.json({
				alerts: [],
				requires_explanation: false,
			})),
		)

		const { queryClient } = renderModal([{
			slug: "test-household",
			name: "Test Household",
			templates: [template],
			householdSlug: "test-household",
		}])
		const invalidate = vi.spyOn(queryClient, "invalidateQueries")

		fireEvent.click(screen.getByRole("button", { name: "Open Apply" }))
		expect(await screen.findByRole("dialog")).toBeInTheDocument()

		const emptyLabel = `${dayjs(emptyWeek[0]).format("MMM D")} - ${dayjs(emptyWeek[6]).format("MMM D")}`
		await waitFor(() => {
			expect(screen.getByRole("button", { name: new RegExp(emptyLabel) })).toHaveAttribute("aria-disabled", "false")
		})
		fireEvent.click(screen.getByRole("button", { name: new RegExp(emptyLabel) }))
		await waitFor(() => {
			expect(screen.getByRole("button", { name: "views.shift_templates.apply.confirm" })).toBeEnabled()
		})
		fireEvent.click(screen.getByRole("button", { name: "views.shift_templates.apply.confirm" }))

		expect(router.post).toHaveBeenCalledWith(
			Routes.applyHouseholdShiftTemplate("test-household", "template-1"),
			{
				week_starts: [weekStartKey(emptyWeek[0], 0)],
				scheduling_explanation: undefined,
			},
			expect.any(Object),
		)

		const visit = vi.mocked(router.post).mock.calls[0]?.[2]
		visit?.onSuccess?.({} as never)
		expect(invalidate).toHaveBeenCalledWith({ queryKey: ["households/test-household/schedule"] })
	})
})
