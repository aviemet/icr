import { MantineProvider } from "@mantine/core"
import { render, screen } from "@testing-library/react"
import { type ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import "@/lib/i18n"
import { theme } from "@/lib/theme"
import PasswordsNew from "@/pages/Devise/Passwords/New"

const formProps = vi.hoisted(() => ({ action: "", method: "" }))

vi.mock("@/components/Form", () => ({
	Form: ({ action, method, children }: { action: string, method: string, children: ReactNode }) => {
		formProps.action = action
		formProps.method = method
		return <form action={ action } data-testid="password-reset-form" method={ method }>{ children }</form>
	},
	Field: ({ children }: { children: ReactNode }) => <div>{ children }</div>,
	Submit: ({ children }: { children: ReactNode }) => <button type="submit">{ children }</button>,
}))

vi.mock("@/features", () => ({
	AuthPaperLayout: ({ children }: { children: ReactNode }) => <div>{ children }</div>,
}))

describe("PasswordsNew", () => {
	beforeEach(() => {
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

	it("submits the reset request to the password create route", () => {
		render(
			<MantineProvider theme={ theme }>
				<PasswordsNew />
			</MantineProvider>,
		)

		expect(screen.getByTestId("password-reset-form")).toHaveAttribute("action", "/users/password")
		expect(formProps.method).toBe("post")
	})
})
