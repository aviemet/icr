import { MantineProvider } from "@mantine/core"
import { cleanup, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { LinkList, LinkListItem } from "@/components/LinkList"
import { theme } from "@/lib/theme"

describe("LinkList", () => {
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

	it("renders each linked row as one link to its href with actions outside the link", async () => {
		const user = userEvent.setup()
		const onAction = vi.fn()
		const onContainerClick = vi.fn()

		render(
			<MantineProvider theme={ theme } defaultColorScheme="dark">
				<div onClick={ onContainerClick }>
					<LinkList>
						<LinkListItem href="/clients/ada" actions={ <button type="button" onClick={ onAction }>Add note</button> }>
							<span>Ada</span>
						</LinkListItem>
						<LinkListItem>
							<span>Plain row</span>
						</LinkListItem>
					</LinkList>
				</div>
			</MantineProvider>,
		)

		const [linkedRow, plainRow] = screen.getAllByRole("listitem")

		const link = within(linkedRow).getByRole("link")
		expect(link.getAttribute("href")).toBe("/clients/ada")
		expect(within(link).queryByRole("button")).toBeNull()

		await user.click(within(linkedRow).getByRole("button", { name: "Add note" }))
		expect(onAction).toHaveBeenCalledTimes(1)
		expect(onContainerClick).not.toHaveBeenCalled()

		expect(within(plainRow).queryByRole("link")).toBeNull()
	})
})
