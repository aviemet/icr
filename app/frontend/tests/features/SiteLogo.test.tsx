import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { SiteLogo } from "@/features/SiteLogo"
import { theme } from "@/lib/theme"

const pageProps = vi.hoisted(() => ({
	settings: {
		company_name: "ICR SLS",
		square_logo_url: "/rails/active_storage/blobs/square.png" as string | undefined,
	},
}))

vi.mock("@/lib/hooks", () => ({
	usePageProps: () => pageProps,
}))

describe("SiteLogo", () => {
	beforeEach(() => {
		cleanup()
		pageProps.settings.square_logo_url = "/rails/active_storage/blobs/square.png"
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

	it("renders the square logo image when present", () => {
		render(
			<MantineProvider theme={ theme }>
				<SiteLogo />
			</MantineProvider>,
		)

		const image = screen.getByRole("img")
		expect(image).toHaveAttribute("src", "/rails/active_storage/blobs/square.png")
	})

	it("falls back to company initials when no logo is attached", () => {
		pageProps.settings.square_logo_url = undefined

		render(
			<MantineProvider theme={ theme }>
				<SiteLogo />
			</MantineProvider>,
		)

		expect(screen.getByText("IS")).toBeInTheDocument()
	})
})
