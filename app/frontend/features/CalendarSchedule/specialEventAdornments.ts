import { useMemo } from "react"

import { type BaseCalendarEvent } from "@/components/Calendar"
import { usePageProps } from "@/lib/hooks"

import { serviceTypeAdornments } from "./serviceTypeAdornments"

export type SpecialEventPrefix = "open_shift" | "non_shift_event"
export type SpecialEventAdornmentField = "border_left" | "bar_left" | "bar_right"
export type SpecialEventSettingKey<
	TPrefix extends SpecialEventPrefix = SpecialEventPrefix,
	TField extends SpecialEventAdornmentField = SpecialEventAdornmentField
> = `${TPrefix}_${TField}_color`

export function specialEventSettingKey<TPrefix extends SpecialEventPrefix, TField extends SpecialEventAdornmentField>(
	prefix: TPrefix,
	field: TField,
): SpecialEventSettingKey<TPrefix, TField> {
	return `${ prefix }_${ field }_color`
}

export function specialEventAdornments(
	settings: Schema.Setting,
	prefix: SpecialEventPrefix,
): Pick<BaseCalendarEvent, "borderLeftColor" | "barLeftColor" | "barRightColor"> {
	return serviceTypeAdornments({
		border_left_color: settings[specialEventSettingKey(prefix, "border_left")],
		bar_left_color: settings[specialEventSettingKey(prefix, "bar_left")],
		bar_right_color: settings[specialEventSettingKey(prefix, "bar_right")],
	})
}

export const useSpecialEventAdornments = () => {
	const { settings } = usePageProps()

	return useMemo(() => ({
		openShift: specialEventAdornments(settings, "open_shift"),
		nonShift: specialEventAdornments(settings, "non_shift_event"),
	}), [settings])
}
