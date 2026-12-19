import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { JobTitleForm } from "@/domains/Settings/JobTitles/Form"
import { emptyPermissions } from "@/domains/Settings/JobTitles/Form/formData"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

vi.mock("@/queries/departments", () => ({
	useGetDepartmentsAsOptions: () => ({
		data: [{ id: "dept-1", name: "Hourly", slug: "hourly" }],
		isStale: false,
		refetch: vi.fn(),
	}),
}))

describe("JobTitleForm", () => {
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

	it("submits resource permission keys unrenamed with boolean values", async () => {
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})
		const queryClient = new QueryClient({
			defaultOptions: { queries: { retry: false } },
		})

		const permissions = structuredClone(emptyPermissions.permissions)
		permissions.timesheet.show = true
		permissions.employee.index = true

		const { container } = render(
			<QueryClientProvider client={ queryClient }>
				<MantineProvider theme={ theme }>
					<JobTitleForm
						to="/settings/job_titles/attendant"
						method="patch"
						job_title={ {
							id: "jt-1",
							slug: "attendant",
							name: "Attendant",
							description: "Frontline hourly employee",
							department_id: "dept-1",
							department: { id: "dept-1", slug: "hourly", name: "Hourly", description: "", position: 0 },
							created_at: null,
							updated_at: null,
						} }
						permissions={ permissions }
					/>
				</MantineProvider>
			</QueryClientProvider>,
		)

		const employeeIndexInput = container.querySelector<HTMLInputElement>(
			'input[name="permissions.employee.index"]',
		)
		expect(employeeIndexInput?.checked).toBe(true)

		fireEvent.click(employeeIndexInput!)
		fireEvent.submit(container.querySelector("form")!)

		await waitFor(() => {
			expect(patchSpy).toHaveBeenCalledTimes(1)
		})

		expect(patchSpy).toHaveBeenCalledWith(
			"/settings/job_titles/attendant",
			expect.objectContaining({
				permissions: expect.objectContaining({
					employee: expect.objectContaining({ index: false }),
					timesheet: expect.objectContaining({ show: true }),
				}),
			}),
			expect.anything(),
		)
		const submittedPayload = patchSpy.mock.calls[0]?.[1]
		expect(submittedPayload).toBeDefined()
		if(submittedPayload && "permissions" in submittedPayload) {
			expect(submittedPayload.permissions).not.toHaveProperty("employee_attributes")
		}
	})
})
