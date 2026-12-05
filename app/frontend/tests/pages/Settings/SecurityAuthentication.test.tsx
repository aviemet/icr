import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import "@/lib/i18n"
import { theme } from "@/lib/theme"
import SecurityAuthentication from "@/pages/Settings/Security/Authentication"

const pageProps = vi.hoisted(() => ({
	security: {
		two_factor_required: false,
		two_factor_grace_days: 7,
		current_user_two_factor_enrolled: false,
	},
	can_update: true,
}))

const patch = vi.hoisted(() => vi.fn())

vi.mock("@inertiajs/react", async importOriginal => ({
	...(await importOriginal<typeof import("@inertiajs/react")>()),
	router: { patch },
}))

vi.mock("@/lib/hooks", async importOriginal => ({
	...(await importOriginal<typeof import("@/lib/hooks")>()),
	usePageProps: () => pageProps,
}))

function renderPage() {
	return render(
		<MantineProvider theme={ theme }>
			<SecurityAuthentication />
		</MantineProvider>,
	)
}

describe("Security authentication page", () => {
	beforeEach(() => {
		cleanup()
		patch.mockClear()
		pageProps.security.current_user_two_factor_enrolled = false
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

	it("blocks enabling enforcement and links to the user's security page when they have no second factor", async () => {
		renderPage()

		await userEvent.click(screen.getByRole("switch"))

		expect(await screen.findByText("Set Up Your Own Two-Factor First")).toBeInTheDocument()
		expect(screen.getByRole("link", { name: "Go to My Security Settings" })).toHaveAttribute("href", "/settings/user/security")
		expect(patch).not.toHaveBeenCalled()

		await userEvent.click(screen.getByRole("button", { name: "Cancel" }))

		expect(patch).not.toHaveBeenCalled()
	})

	it("enables enforcement directly when the user already has a second factor", async () => {
		pageProps.security.current_user_two_factor_enrolled = true
		renderPage()

		await userEvent.click(screen.getByRole("switch"))

		expect(patch).toHaveBeenCalledWith(expect.any(String), { settings: { two_factor_required: true } })
		expect(screen.queryByText("Set Up Your Own Two-Factor First")).not.toBeInTheDocument()
	})
})
