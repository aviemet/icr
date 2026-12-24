import { useTranslation } from "react-i18next"

import { Link } from "@/components"
import { Routes } from "@/lib"
import { useFeatures, usePermissions } from "@/lib/hooks"

import { isWithinClockWindow } from "./clockWindow"

interface ClockShiftButtonProps {
	startsAt: Date | string
	endsAt: Date | string
}

export function ClockShiftButton({ startsAt, endsAt }: ClockShiftButtonProps) {
	const { t } = useTranslation()
	const { enabled } = useFeatures()
	const { can } = usePermissions()

	if(!enabled("evv_clock") || !can("clock_entries", "create")) return null
	if(!isWithinClockWindow(startsAt, endsAt)) return null

	return (
		<Link
			href={ Routes.clock() }
			as="button"
			buttonProps={ {
				variant: "light",
				size: "compact-xs",
				color: "blue",
			} }
		>
			{ t("views.evv.clock.open_clock") }
		</Link>
	)
}
