import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { LinkDoctorForm } from "@/domains/Clients/Medical/LinkDoctorForm"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
}))

vi.mock("@inertiajs/react", async () => {
	const actual = await vi.importActual<typeof import("@inertiajs/react")>("@inertiajs/react")
	return {
		...actual,
		router: {
			visit: vi.fn(),
			reload: vi.fn(),
		},
	}
})

vi.mock("@/queries", () => ({
	useGetDoctorsAsOptions: () => ({
		data: [
			{ id: "doctor-1", name: "Existing Doctor" },
		],
		isStale: false,
		refetch: vi.fn(),
	}),
}))

vi.mock("@/lib", async () => {
	const actual = await vi.importActual<typeof import("@/lib")>("@/lib")
	return {
		...actual,
		Routes: {
			...actual.Routes,
			clientDoctors: (slug: string) => `/clients/${slug}/doctors`,
		},
	}
})

describe("LinkDoctorForm", () => {
	beforeEach(() => {
		Element.prototype.scrollIntoView = vi.fn()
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

	it("reveals new doctor fields when New Doctor is selected", async () => {
		const user = userEvent.setup()

		render(
			<MantineProvider theme={ theme } env="test">
				<LinkDoctorForm clientSlug="test-testerson" />
			</MantineProvider>,
		)

		expect(document.querySelector('[name="doctor.person.first_name"]')).toBeNull()
		expect(screen.getByRole("button", { name: "views.clients.show.medical.link_doctor" })).toBeTruthy()

		await user.click(screen.getByRole("combobox", { name: "views.clients.show.medical.doctor" }))

		const separator = await screen.findByRole("option", { name: "────────", hidden: true })
		expect(separator).toHaveAttribute("aria-disabled", "true")

		await user.click(await screen.findByRole("option", {
			name: "views.clients.show.medical.new_doctor",
			hidden: true,
		}))

		await waitFor(() => {
			expect(document.querySelector('[name="doctor.person.first_name"]')).toBeTruthy()
		})
		expect(screen.getByRole("button", { name: "views.clients.show.medical.create_and_link_doctor" })).toBeTruthy()
	})
})
