import { router } from "@inertiajs/react"
import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { Form, Submit } from "@/components/Form"
import { ChannelToggles } from "@/domains/Settings/Notifications/ChannelToggles"
import { theme } from "@/lib/theme"

function renderToggles(channels: string[], lockedBell: boolean) {
	render(
		<MantineProvider theme={ theme }>
			<Form
				action="/test"
				method="patch"
				railsAttributes={ false }
				initialData={ { rules: { alert: { channels } } } }
			>
				<ChannelToggles name="rules.alert.channels" lockedBell={ lockedBell } />
				<Submit>Save</Submit>
			</Form>
		</MantineProvider>,
	)
}

describe("ChannelToggles", () => {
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

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it("toggles channels on and off in the submitted payload", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})
		renderToggles(["bell", "email"], false)

		await user.click(screen.getByRole("button", { name: "Email" }))
		await user.click(screen.getByRole("button", { name: "SMS" }))
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenLastCalledWith("/test", { rules: { alert: { channels: ["bell", "sms"] } } }, expect.any(Object))
	})

	it("keeps the bell when it is locked", async () => {
		const user = userEvent.setup()
		const patchSpy = vi.spyOn(router, "patch").mockImplementation(() => {})
		renderToggles(["bell", "email"], true)

		await user.click(screen.getByRole("button", { name: "Bell" }))
		await user.click(screen.getByRole("button", { name: "Save" }))

		expect(patchSpy).toHaveBeenLastCalledWith("/test", { rules: { alert: { channels: ["bell", "email"] } } }, expect.any(Object))
	})
})
