import { useTranslation } from "react-i18next"

import { Link } from "@/components"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface AddClockTimesLinkProps {
	shiftId: string
}

/** Shown under a finished shift nobody clocked, for people who can enter its times. */
export function AddClockTimesLink({ shiftId }: AddClockTimesLinkProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	if(!can("clock_entries", "review")) return null

	return (
		<Link href={ Routes.evvReview({ shift: shiftId }) } fz="xs">
			{ t("views.timesheets.employee_review.add_clock_times") }
		</Link>
	)
}
