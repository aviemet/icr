import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ClientForm } from "@/domains/Clients/Form"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", async importOriginal => ({
	...(await importOriginal<typeof import("@inertiajs/react")>()),
	router: {
		visit: vi.fn(),
		reload: vi.fn(),
	},
}))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

function buildClient(overrides: Partial<Schema.ClientsFormData> = {}): Schema.ClientsFormData {
	return {
		first_name: "",
		full_name: "",
		last_name: "",
		name: "",
		person: {
			agency_role: "Client",
			login_enabled: false,
			invitation_pending: false,
			name: "",
			first_name: "",
			last_name: "",
		},
		person_id: "",
		color_mappings: {},
		custom_attendant_colors: false,
		requires_24_hour_coverage: true,
		...overrides,
	}
}

const regionalCenterOptions = [{
	id: "rc-1",
	name: "North Regional Center",
	code: "NRC",
	street: "100 Main Street",
	city: "Oakland",
	created_at: new Date("2024-01-01"),
	updated_at: new Date("2024-01-01"),
}]

function emptyCombobox() {
	return screen.getAllByRole("combobox").find((element) => {
		return element instanceof HTMLInputElement && element.value === ""
	})
}

function optionWithValue(value: string) {
	return screen.findByRole("option", {
		name: (_label, element) => element.getAttribute("value") === value,
		hidden: true,
	})
}

describe("ClientForm", () => {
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

	it("defaults preferred language to English", async () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientForm to="/clients" client={ buildClient() } />
			</MantineProvider>,
		)

		await waitFor(() => {
			expect(screen.getByDisplayValue("English")).toBeTruthy()
		})
	})

	it("reveals regional center fields when referral source is regional center", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<ClientForm
					to="/clients"
					client={ buildClient() }
					regionalCenterOptions={ regionalCenterOptions }
				/>
			</MantineProvider>,
		)

		expect(screen.queryByDisplayValue("North Regional Center")).toBeNull()

		const referralSource = emptyCombobox()
		expect(referralSource).toBeTruthy()
		await user.click(referralSource!)
		await user.click(await optionWithValue("regional_center"))

		const regionalCenter = emptyCombobox()
		expect(regionalCenter).toBeTruthy()
		await user.click(regionalCenter!)
		expect(await screen.findByText("100 Main Street, Oakland")).toBeTruthy()
	})

	it("defaults referral source from regional_center_id", async () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientForm
					to="/clients"
					client={ buildClient({ regional_center_id: "rc-1" }) }
					regionalCenterOptions={ regionalCenterOptions }
				/>
			</MantineProvider>,
		)

		await waitFor(() => {
			expect(screen.getByDisplayValue("North Regional Center")).toBeTruthy()
		})
	})

	it("shows facilitator options on create and hides them on edit", async () => {
		const facilitatorOptions = [{
			id: "fac-1",
			slug: "ada-facilitator",
			name: "Ada Facilitator",
			first_name: "Ada",
			last_name: "Facilitator",
			full_name: "Ada Facilitator",
			created_at: new Date("2024-01-01"),
			updated_at: new Date("2024-01-01"),
			person: {
				agency_role: "Employee",
				login_enabled: true,
				invitation_pending: false,
				name: "Ada Facilitator",
				first_name: "Ada",
				last_name: "Facilitator",
			},
		}] as Schema.CaseloadsFacilitator[]

		const { rerender } = render(
			<MantineProvider theme={ theme }>
				<ClientForm
					to="/clients"
					client={ buildClient() }
					facilitatorOptions={ facilitatorOptions }
				/>
			</MantineProvider>,
		)

		expect(screen.getByRole("combobox", { name: "views.clients.form.facilitator" })).toBeTruthy()

		rerender(
			<MantineProvider theme={ theme }>
				<ClientForm
					to="/clients/casey"
					method="put"
					client={ buildClient({ id: "client-1", slug: "casey" }) }
					facilitatorOptions={ facilitatorOptions }
				/>
			</MantineProvider>,
		)

		expect(screen.queryByRole("combobox", { name: "views.clients.form.facilitator" })).toBeNull()
	})
})
