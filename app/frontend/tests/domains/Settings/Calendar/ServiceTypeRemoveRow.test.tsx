import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { ModalsProvider } from "@mantine/modals"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ServiceTypeRemoveRow } from "@/domains/Settings/Calendar/ServiceTypes/ServiceTypeRemoveRow"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

vi.mock("@inertiajs/react", () => ({
	router: {
		reload: vi.fn(),
		post: vi.fn(),
		delete: vi.fn(),
		patch: vi.fn(),
		get: vi.fn(),
	},
}))

vi.mock("react-i18next", () => ({
	useTranslation: () => ({ t: (key: string) => key }),
}))

const serviceType = {
	id: "1",
	name: "Respite Care",
	slug: "respite-care",
	active: true,
	system: false,
	in_use: false,
} as Schema.ServiceTypesIndex

function renderRow(record: Schema.ServiceTypesIndex, onDone = vi.fn()) {
	render(
		<MantineProvider theme={ theme }>
			<ModalsProvider>
				<ServiceTypeRemoveRow serviceType={ record } onDone={ onDone } />
			</ModalsProvider>
		</MantineProvider>,
	)
	return onDone
}

describe("ServiceTypeRemoveRow", () => {
	beforeEach(() => {
		cleanup()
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

	it("deletes only after confirmation", async () => {
		const user = userEvent.setup()
		const onDone = renderRow(serviceType)

		await user.click(screen.getByRole("button", { name: "views.settings.calendar.service_types_remove_button" }))
		expect(router.delete).not.toHaveBeenCalled()

		const confirm = await screen.findAllByRole("button", { name: "views.settings.calendar.service_types_remove_button" })
		await user.click(confirm[confirm.length - 1])

		expect(router.delete).toHaveBeenCalledWith(Routes.settingsServiceType("respite-care"), { preserveScroll: true })
		expect(onDone).toHaveBeenCalled()
	})

	it.each([
		{ label: "an unused custom type", record: serviceType, key: "service_types_remove_confirm_delete" },
		{ label: "a type shifts use", record: { ...serviceType, in_use: true }, key: "service_types_remove_confirm_disable" },
		{ label: "a system type", record: { ...serviceType, system: true }, key: "service_types_remove_confirm_disable" },
	])("explains the outcome for $label before removing it", async ({ record, key }) => {
		const user = userEvent.setup()
		renderRow(record)

		await user.click(screen.getByRole("button", { name: "views.settings.calendar.service_types_remove_button" }))

		expect(await screen.findByText(`views.settings.calendar.${ key }`)).toBeInTheDocument()
	})

	it("restores an inactive service type", async () => {
		const user = userEvent.setup()
		renderRow({ ...serviceType, active: false })

		await user.click(screen.getByRole("button", { name: "views.settings.calendar.service_types_restore_button" }))

		expect(router.patch).toHaveBeenCalledWith(
			Routes.settingsServiceType("respite-care"),
			{ service_type: { active: true } },
			{ preserveScroll: true },
		)
	})
})
