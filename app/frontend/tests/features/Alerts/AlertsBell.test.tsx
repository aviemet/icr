import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { AlertsBell } from "@/features/Alerts"
import { theme } from "@/lib/theme"
import { type AppAlert } from "@/types"

const pageProps = vi.hoisted(() => ({
	alerts: [] as AppAlert[],
}))

vi.mock("@/lib/hooks", () => ({
	usePageProps: () => pageProps,
}))

vi.mock("@/components/Link", () => ({
	Link: ({ href, children }: { href: string, children: React.ReactNode }) => <a href={ href }>{ children }</a>,
}))

function renderBell() {
	return render(
		<MantineProvider theme={ theme }>
			<AlertsBell />
		</MantineProvider>,
	)
}

describe("AlertsBell", () => {
	beforeEach(() => {
		cleanup()
		pageProps.alerts = []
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

	it("shows the alert count and lists every alert with its link", async () => {
		pageProps.alerts = [
			{ key: "two_factor_enrollment", severity: "critical", message: "Set up two-factor", href: "/settings/user/security" },
			{ key: "other", severity: "info", message: "Something else", href: null },
		]
		renderBell()

		expect(screen.getByRole("button", { name: "Alerts (2)" })).toBeInTheDocument()
		expect(screen.getByText("2")).toBeInTheDocument()

		await userEvent.click(screen.getByRole("button", { name: "Alerts (2)" }))

		expect(await screen.findByRole("link", { name: "Set up two-factor", hidden: true })).toHaveAttribute("href", "/settings/user/security")
		expect(screen.getByText("Something else")).toBeInTheDocument()
		expect(screen.queryByRole("link", { name: "Something else", hidden: true })).not.toBeInTheDocument()
	})

	it("hides the count and shows the empty state when there are no alerts", async () => {
		renderBell()

		expect(screen.queryByText("0")).not.toBeInTheDocument()

		await userEvent.click(screen.getByRole("button", { name: "Alerts (0)" }))

		expect(await screen.findByText("No alerts.")).toBeInTheDocument()
	})
})
