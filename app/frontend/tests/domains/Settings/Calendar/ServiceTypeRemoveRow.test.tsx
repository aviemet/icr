import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ServiceTypeRemoveRow } from "@/domains/Settings/Calendar/ServiceTypes/ServiceTypeRemoveRow"
import { Routes } from "@/lib"
import { theme } from "@/lib/theme"

const openConfirmModal = vi.hoisted(() => vi.fn())

vi.mock("@inertiajs/react", () => ({
	router: {
		reload: vi.fn(),
		post: vi.fn(),
		delete: vi.fn(),
		patch: vi.fn(),
		get: vi.fn(),
	},
}))

vi.mock("@mantine/modals", () => ({
	useModals: () => ({ openConfirmModal }),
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
			<ServiceTypeRemoveRow serviceType={ record } onDone={ onDone } />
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
		expect(openConfirmModal).toHaveBeenCalled()

		openConfirmModal.mock.calls[0][0].onConfirm()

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

		const children = openConfirmModal.mock.calls.at(-1)?.[0]?.children
		render(<MantineProvider theme={ theme }>{ children }</MantineProvider>)
		expect(screen.getByText(`views.settings.calendar.${ key }`)).toBeInTheDocument()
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
