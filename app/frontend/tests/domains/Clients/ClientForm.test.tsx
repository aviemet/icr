import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ClientForm } from "@/domains/Clients/Form"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", () => ({
	Form: ({ children }: { children?: React.ReactNode }) => <form>{ children }</form>,
	useFormContext: () => null,
	router: {
		visit: vi.fn(),
		reload: vi.fn(),
	},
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
			name: "",
			first_name: "",
			last_name: "",
		},
		person_id: "",
		color_mappings: {},
		...overrides,
	}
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

	it("marks first and last name as required", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientForm to="/clients" client={ buildClient() } />
			</MantineProvider>,
		)

		expect(screen.getByRole("textbox", { name: /First Name/ })).toBeRequired()
		expect(screen.getByRole("textbox", { name: /Last Name/ })).toBeRequired()
		expect(screen.getByRole("textbox", { name: /Middle Name/ })).not.toBeRequired()
		expect(screen.getByRole("textbox", { name: /Client #/ })).not.toBeRequired()
	})

	it("omits preferred hospital and share of cost", () => {
		render(
			<MantineProvider theme={ theme }>
				<ClientForm to="/clients" client={ buildClient() } />
			</MantineProvider>,
		)

		expect(screen.queryByRole("textbox", { name: /Preferred Hospital/ })).toBeNull()
		expect(screen.queryByLabelText(/Share of Cost/i)).toBeNull()
		expect(screen.getByLabelText("Preferred Language")).toBeTruthy()
	})

	it("puts referral source first and shows UCI only for regional center", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme }>
				<ClientForm
					to="/clients"
					client={ buildClient() }
					regionalCenterOptions={ [{
						id: "rc-1",
						name: "North Regional Center",
						code: "NRC",
						street: "100 Main Street",
						city: "Oakland",
						created_at: new Date("2024-01-01"),
						updated_at: new Date("2024-01-01"),
					}] }
				/>
			</MantineProvider>,
		)

		expect(screen.getByLabelText("Referral source")).toBeTruthy()
		expect(screen.queryByLabelText("UCI Number")).toBeNull()
		expect(screen.queryByLabelText("Regional Center")).toBeNull()

		await user.click(screen.getByLabelText("Referral source"))
		await user.click(await screen.findByRole("option", { name: "Regional center", hidden: true }))

		expect(screen.getByLabelText("UCI Number")).toBeTruthy()
		expect(screen.getByLabelText("Regional Center")).toBeTruthy()

		await user.click(screen.getByLabelText("Regional Center"))
		expect(await screen.findByText("100 Main Street, Oakland")).toBeTruthy()
	})
})
