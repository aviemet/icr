import { darken, isLightColor, lighten } from "@mantine/core"

import { vars } from "@/lib"
import { useStore } from "@/lib/store"

export function useEventColorVars(color: string | undefined, filled: boolean) {
	const { getContrastingColor } = useStore()

	const eventColor = color || vars.colors.primaryColors.filled

	const contrastingColor = filled
		? getContrastingColor(eventColor)
		: `light-dark(${ vars.colors.black }, ${ vars.colors.white })`

	return {
		"--event-color": eventColor,
		"--contrasting-color": contrastingColor,
		"--hover-color": isLightColor(eventColor) ? lighten(eventColor, 0.15) : darken(eventColor, 0.15),
	}
}
