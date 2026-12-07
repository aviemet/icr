import { type BaseCalendarEvent } from "@/components/Calendar"

type ServiceTypeAdornmentFields = Pick<Schema.ServiceType, "border_left_color" | "bar_left_color" | "bar_right_color">

export function serviceTypeAdornments(
	serviceType: Partial<ServiceTypeAdornmentFields> | null | undefined,
): Pick<BaseCalendarEvent, "borderLeftColor" | "barLeftColor" | "barRightColor"> {
	return {
		...(serviceType?.border_left_color ? { borderLeftColor: serviceType.border_left_color } : {}),
		...(serviceType?.bar_left_color ? { barLeftColor: serviceType.bar_left_color } : {}),
		...(serviceType?.bar_right_color ? { barRightColor: serviceType.bar_right_color } : {}),
	}
}
