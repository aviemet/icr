import { type MantineTheme } from "@mantine/core"
import { beforeEach, describe, expect, it, vi } from "vitest"

import * as colors from "@/lib/colors"
import { useStore } from "@/lib/store"

describe("contrastingColorSlice", () => {
	beforeEach(() => {
		useStore.setState({ contrastingColorsMap: new Map() })
	})

	it("computes a contrasting color once per input color and serves repeats from the cache", () => {
		const calculate = vi.spyOn(colors, "calculateContrastingColor").mockReturnValue("#ffffff")
		const theme = {} as MantineTheme

		useStore.getState().setThemeData(theme, "dark")

		expect(useStore.getState().getContrastingColor("#123456")).toBe("#ffffff")
		expect(useStore.getState().getContrastingColor("#123456")).toBe("#ffffff")
		expect(calculate).toHaveBeenCalledTimes(1)
		expect(calculate).toHaveBeenCalledWith("#123456", theme, "dark")

		useStore.getState().getContrastingColor("#abcdef")
		expect(calculate).toHaveBeenCalledTimes(2)

		calculate.mockRestore()
	})
})
