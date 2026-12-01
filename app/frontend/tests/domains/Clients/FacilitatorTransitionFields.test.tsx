import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { FacilitatorTransitionFields } from "@/domains/Clients/CareServices/FacilitatorTransitionFields"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string, options?: Record<string, string>) => {
			if(key === "views.clients.show.care.facilitator") return "Facilitator"
			if(key === "views.clients.show.care.change_hint") {
				return `Set ${options?.current ?? ""}'s last day and ${options?.incoming ?? ""}'s first day.`
			}
			if(key === "views.clients.show.care.last_day") return `Last day with ${options?.name ?? ""}`
			if(key === "views.clients.show.care.first_day") return `First day with ${options?.name ?? ""}`
			if(key === "views.clients.show.care.new_facilitator") return "the new facilitator"
			return key
		},
	}),
}))

describe("FacilitatorTransitionFields", () => {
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

	it("hides transition dates until a different facilitator is chosen", () => {
		const { rerender } = render(
			<MantineProvider theme={ theme }>
				<FacilitatorTransitionFields
					facilitatorOptions={ [
						{ value: "fac-1", label: "Ada Facilitator" },
						{ value: "fac-2", label: "Bea Facilitator" },
					] }
					currentName="Ada Facilitator"
					managerId={ null }
					onManagerIdChange={ vi.fn() }
					endsAt=""
					onEndsAtChange={ vi.fn() }
					startsAt=""
					onStartsAtChange={ vi.fn() }
					excludeManagerId="fac-1"
				/>
			</MantineProvider>,
		)

		expect(screen.getByRole("combobox", { name: "Facilitator" })).toBeTruthy()
		expect(screen.queryByText("Last day with Ada Facilitator")).toBeNull()
		expect(screen.queryByText(/First day with/)).toBeNull()

		rerender(
			<MantineProvider theme={ theme }>
				<FacilitatorTransitionFields
					facilitatorOptions={ [
						{ value: "fac-1", label: "Ada Facilitator" },
						{ value: "fac-2", label: "Bea Facilitator" },
					] }
					currentName="Ada Facilitator"
					managerId="fac-2"
					onManagerIdChange={ vi.fn() }
					endsAt=""
					onEndsAtChange={ vi.fn() }
					startsAt=""
					onStartsAtChange={ vi.fn() }
					excludeManagerId="fac-1"
				/>
			</MantineProvider>,
		)

		expect(screen.getByText("Last day with Ada Facilitator")).toBeTruthy()
		expect(screen.getByText("First day with Bea Facilitator")).toBeTruthy()
		expect(screen.getByText("Set Ada Facilitator's last day and Bea Facilitator's first day.")).toBeTruthy()
	})
})
