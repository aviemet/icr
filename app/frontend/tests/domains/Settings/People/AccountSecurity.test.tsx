import { MantineProvider } from "@mantine/core"
import { render } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import "@/lib/i18n"
import { AccountSecurity } from "@/domains/Settings/People/AccountSecurity"
import { theme } from "@/lib/theme"

const patch = vi.hoisted(() => vi.fn())
const destroy = vi.hoisted(() => vi.fn())

vi.mock("@inertiajs/react", async importOriginal => ({
	...(await importOriginal<typeof import("@inertiajs/react")>()),
	router: { patch, delete: destroy },
}))

describe("AccountSecurity", () => {
	beforeEach(() => {
		patch.mockReset()
		destroy.mockReset()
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

	it("masks both password fields", () => {
		render(
			<MantineProvider theme={ theme }>
				<AccountSecurity
					personSlug="ada-lovelace"
					account={ {
						email: "ada@example.com",
						force_password_reset: false,
						totp_enrolled: false,
						two_factor_enforcement: null,
						sessions: [],
						authentication_events: [],
					} }
				/>
			</MantineProvider>,
		)

		const passwordInputs = document.querySelectorAll('input[type="password"]')
		expect(passwordInputs).toHaveLength(2)
	})
})
