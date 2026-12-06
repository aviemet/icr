import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { FormattedTitle } from "@/components/FormattedTitle"

describe("FormattedTitle", () => {
	it("renders tagged text as bold, italic and underline elements", () => {
		render(<p>
			<FormattedTitle text="[b]Ada[/b] [i]Lovelace[/i] [u]9am[/u]" />
		</p>)

		expect(screen.getByText("Ada").tagName).toBe("STRONG")
		expect(screen.getByText("Lovelace").tagName).toBe("EM")
		expect(screen.getByText("9am").tagName).toBe("U")
	})
})
