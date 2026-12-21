import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { SupportNetworkPanel, type SupportContactRecord } from "@/features/PersonContact"
import { theme } from "@/lib/theme"

const canUpdate = vi.hoisted(() => ({ value: true }))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	Link: ({ children, href, ...props }: { children?: React.ReactNode, href: string }) => (
		<a href={ href } { ...props }>{ children }</a>
	),
	router: { visit: vi.fn(), delete: vi.fn() },
}))

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	useRecordCanUpdate: () => canUpdate.value,
}))

function buildSupportContact(id: string, name: string): SupportContactRecord {
	return {
		id,
		name,
		relationship: "family",
		priority: 1,
		is_emergency: false,
		person: {
			id: `person-${id}`,
			agency_role: "",
			name,
			slug: `person-${id}`,
			invitation_pending: false,
			login_enabled: false,
			contact: {
				id: `contact-${id}`,
				contactable_id: `person-${id}`,
				contactable_type: "Person",
				addresses: [],
				emails: [],
				phones: [],
			},
		},
	}
}

function renderPanel() {
	render(
		<MantineProvider theme={ theme }>
			<SupportNetworkPanel
				supportContacts={ [buildSupportContact("sc-1", "Rosa Santos"), buildSupportContact("sc-2", "Luis Santos")] }
				newPath="/clients/maria/support_contacts/new"
				showPath={ id => `/clients/maria/support_contacts/${id}` }
			/>
		</MantineProvider>,
	)
}

describe("SupportNetworkPanel", () => {
	beforeEach(() => {
		cleanup()
		canUpdate.value = true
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

	it("links each natural support row to that person's page", () => {
		renderPanel()

		expect(screen.getByRole("link", { name: "Rosa Santos" })).toHaveAttribute("href", "/clients/maria/support_contacts/sc-1")
		expect(screen.getByRole("link", { name: "Luis Santos" })).toHaveAttribute("href", "/clients/maria/support_contacts/sc-2")
	})

	it("offers the add page only to users who can update the client", () => {
		renderPanel()
		expect(document.querySelector("a[href='/clients/maria/support_contacts/new']")).toBeTruthy()

		cleanup()
		canUpdate.value = false
		renderPanel()
		expect(document.querySelector("a[href='/clients/maria/support_contacts/new']")).toBeNull()
	})
})
