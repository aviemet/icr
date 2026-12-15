import { type Page } from "@inertiajs/core"
import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { HouseholdProfileForm } from "@/domains/Households/Profile/Form"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

const canUpdateState = { value: true }

function inertiaPage(): Page {
	return {
		component: "Households/Show",
		props: { errors: {} },
		url: "/households/murphy-home?tab=profile",
		version: null,
		flash: {},
		rescuedProps: [],
		rememberedState: {},
	}
}

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	useRecordCanUpdate: () => canUpdateState.value,
}))

function buildHousehold(): Schema.HouseholdsShow {
	return {
		id: "hh-1",
		slug: "murphy-home",
		name: "Murphy Home",
		clients: [],
		compliance_form_submissions: [],
		current_memberships: [],
		past_memberships: [],
		shift_templates: [],
		contact: {
			id: "contact-1",
			contactable_id: "hh-1",
			contactable_type: "Household",
			addresses: [],
			emails: [],
			phones: [],
			created_at: new Date("2024-01-01"),
			updated_at: new Date("2024-01-01"),
		},
		created_at: new Date("2024-01-01"),
		updated_at: new Date("2024-01-01"),
	}
}

describe("HouseholdProfileForm", () => {
	beforeEach(() => {
		cleanup()
		canUpdateState.value = true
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

	it("submits the household name to the household profile update", async () => {
		const user = userEvent.setup()
		const put = vi.spyOn(router, "put").mockImplementation((_url, _data, options) => {
			options?.onSuccess?.(inertiaPage())
		})

		render(
			<MantineProvider theme={ theme }>
				<HouseholdProfileForm household={ buildHousehold() } />
			</MantineProvider>,
		)

		expect(screen.getByText("Murphy Home")).toBeInTheDocument()
		await user.click(screen.getByRole("button", { name: "Edit Household" }))
		await user.clear(screen.getByRole("textbox", { name: /Name/ }))
		await user.type(screen.getByRole("textbox", { name: /Name/ }), "Murphy Residence")

		const form = screen.getByRole("button", { name: "Update Household" }).closest("form")
		expect(form).not.toBeNull()
		if(form) fireEvent.submit(form)

		await waitFor(() => {
			expect(put).toHaveBeenCalled()
		})

		expect(put.mock.calls[0]?.[0]).toBe(Routes.household("murphy-home"))
		expect(put.mock.calls[0]?.[1]).toEqual({
			tab: "profile",
			household: {
				name: "Murphy Residence",
			},
		})
	})
})
