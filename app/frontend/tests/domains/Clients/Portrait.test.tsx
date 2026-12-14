import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ClientPortrait } from "@/domains/Clients/Portrait"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

vi.mock("react-i18next", () => ({
	useTranslation: () => ({
		t: (key: string) => key,
	}),
	initReactI18next: { type: "3rdParty", init: () => {} },
}))

vi.mock("@inertiajs/react", () => ({
	router: {
		post: vi.fn(),
		delete: vi.fn(),
	},
}))

const canUpdateState = { value: true }

vi.mock("@/lib/hooks", async (importOriginal) => ({
	...await importOriginal<typeof import("@/lib/hooks")>(),
	useRecordCanUpdate: () => canUpdateState.value,
}))

function buildClient(overrides: Partial<Schema.ClientsShow> = {}): Schema.ClientsShow {
	return {
		id: "client-1",
		slug: "beulah-murphy",
		name: "Beulah Murphy",
		full_name: "Beulah Murphy",
		first_name: "Beulah",
		last_name: "Murphy",
		person_id: "person-1",
		person: {
			id: "person-1",
			name: "Beulah Murphy",
			first_name: "Beulah",
			last_name: "Murphy",
		} as Schema.PeopleShow,
		portrait_url: "/portraits/beulah-thumb",
		portrait_medium_url: "/portraits/beulah-medium",
		...overrides,
	} as Schema.ClientsShow
}

function renderPortrait(client: Schema.ClientsShow = buildClient()) {
	return render(
		<MantineProvider theme={ theme } defaultColorScheme="dark">
			<ModalsProvider>
				<ClientPortrait client={ client } />
			</ModalsProvider>
		</MantineProvider>,
	)
}

describe("ClientPortrait", () => {
	beforeEach(() => {
		cleanup()
		canUpdateState.value = true
		vi.clearAllMocks()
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

	it("keeps remove off the header until the portrait modal is open", async () => {
		const user = userEvent.setup()
		renderPortrait()

		expect(screen.queryByRole("button", { name: "Delete views.clients.show.profile.portrait_remove" })).not.toBeInTheDocument()

		await user.click(screen.getByRole("button", { name: "views.clients.show.profile.portrait_view" }))

		expect(await screen.findByRole("button", { name: "Delete views.clients.show.profile.portrait_remove" })).toBeInTheDocument()
	})

	it("opens a view-only portrait modal when the user cannot update", async () => {
		const user = userEvent.setup()
		canUpdateState.value = false
		renderPortrait()

		await user.click(screen.getByRole("button", { name: "views.clients.show.profile.portrait_view" }))

		expect(await screen.findByRole("img", { name: "Beulah Murphy" })).toHaveAttribute("src", "/portraits/beulah-medium")
		expect(screen.queryByLabelText(/views\.clients\.show\.profile\.portrait_replace/)).not.toBeInTheDocument()
		expect(screen.queryByRole("button", { name: "Delete views.clients.show.profile.portrait_remove" })).not.toBeInTheDocument()
	})

	it("offers replace and remove in the modal when the user can update", async () => {
		const user = userEvent.setup()
		renderPortrait()

		await user.click(screen.getByRole("button", { name: "views.clients.show.profile.portrait_view" }))

		expect(await screen.findByLabelText(/views\.clients\.show\.profile\.portrait_replace/)).toBeInTheDocument()
		expect(screen.getByRole("button", { name: "Delete views.clients.show.profile.portrait_remove" })).toBeInTheDocument()
	})

	it("posts a chosen portrait file to the client portrait route", async () => {
		const user = userEvent.setup()
		renderPortrait()

		await user.click(screen.getByRole("button", { name: "views.clients.show.profile.portrait_view" }))

		const file = new File(["bytes"], "portrait.png", { type: "image/png" })
		await user.upload(await screen.findByLabelText(/views\.clients\.show\.profile\.portrait_replace/), file)

		expect(router.post).toHaveBeenCalledWith(
			Routes.clientPortrait("beulah-murphy"),
			{ portrait: file },
			{ forceFormData: true },
		)
	})
})
