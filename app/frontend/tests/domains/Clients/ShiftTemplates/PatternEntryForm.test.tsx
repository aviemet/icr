import { MantineProvider } from "@mantine/core"
import { DatesProvider } from "@mantine/dates"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { PatternEntryForm } from "@/domains/Clients/ShiftTemplates/PatternEntryForm"
import { theme } from "@/lib/theme"

const employeeId = "emp-1"
const employeeName = "Corina Swift"

const client = {
	id: "client-1",
	clients_attendants: [
		{
			role: "attendant" as const,
			starts_at: "2026-01-01T00:00:00.000Z",
			attendant: { id: employeeId, name: employeeName },
		},
	],
}

function renderForm(onSave: (entry: unknown) => void) {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	})

	return render(
		<QueryClientProvider client={ queryClient }>
			<MantineProvider theme={ theme } defaultColorScheme="dark" env="test">
				<DatesProvider settings={ { consistentWeeks: true } }>
					<PatternEntryForm
						client={ client }
						initial={ {
							day_of_week: 0,
							starts_at: "09:00:00",
							ends_at: "15:00:00",
							service_type_id: "regular",
						} }
						onSave={ onSave }
					/>
				</DatesProvider>
			</MantineProvider>
		</QueryClientProvider>,
	)
}

describe("PatternEntryForm", () => {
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

	it("saves the selected employee and clock times as a local draft", async () => {
		const user = userEvent.setup()
		const onSave = vi.fn()
		renderForm(onSave)

		await user.click(screen.getByRole("combobox", { name: "Employee" }))
		await user.click(await screen.findByRole("option", { name: employeeName, hidden: true }))
		await user.click(screen.getByRole("button", { name: "Save Template" }))

		await waitFor(() => {
			expect(onSave).toHaveBeenCalledTimes(1)
		})

		expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
			day_of_week: 0,
			starts_at: "09:00:00",
			ends_at: "15:00:00",
			employee_id: employeeId,
			service_type_id: "regular",
		}))
	})

	it("keeps an overnight service type slug when saving an existing entry", async () => {
		const user = userEvent.setup()
		const onSave = vi.fn()
		const queryClient = new QueryClient({
			defaultOptions: { queries: { retry: false } },
		})

		render(
			<QueryClientProvider client={ queryClient }>
				<MantineProvider theme={ theme } defaultColorScheme="dark" env="test">
					<DatesProvider settings={ { consistentWeeks: true } }>
						<PatternEntryForm
							client={ client }
							initial={ {
								day_of_week: 6,
								starts_at: "22:00:00",
								ends_at: "06:00:00",
								employee_id: employeeId,
								service_type_id: "6a3238e2-974a-4380-912d-68beec042882",
								service_type: {
									id: "6a3238e2-974a-4380-912d-68beec042882",
									name: "Overnight",
									slug: "overnight",
									active: true,
									system: false,
									position: 2,
									assignable: true,
									allows_shift_notes: false,
									billable: true,
									counts_toward_coverage: true,
									payable: true,
									requires_notes: false,
									tracks_mileage: false,
									color: "#15803D",
								},
							} }
							onSave={ onSave }
						/>
					</DatesProvider>
				</MantineProvider>
			</QueryClientProvider>,
		)

		await user.click(screen.getByRole("button", { name: "Save Template" }))

		await waitFor(() => {
			expect(onSave).toHaveBeenCalledWith(expect.objectContaining({
				service_type_id: "overnight",
			}))
		})
	})
})
