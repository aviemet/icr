import { useTranslation } from "react-i18next"

import { Group, Link, Text } from "@/components"
import { formatter, Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface ClockRecordLineProps {
	clockEntryId: string
	scheduledStartsAt: Date
	scheduledEndsAt: Date
}

/** Shown under a clocked shift's paid times: what was scheduled, and where to correct the clock. */
export function ClockRecordLine({ clockEntryId, scheduledStartsAt, scheduledEndsAt }: ClockRecordLineProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const times = `${formatter.datetime.timeLong(scheduledStartsAt)} - ${formatter.datetime.timeLong(scheduledEndsAt)}`

	return (
		<Group gap={ 8 } wrap="nowrap">
			<Text size="xs" c="dimmed">
				{ t("views.timesheets.employee_review.scheduled_times", { times }) }
			</Text>
			{ can("clock_entries", "review") && (
				<Link href={ Routes.evvReview({ entry: clockEntryId }) } fz="xs">
					{ t("views.timesheets.employee_review.clock_record") }
				</Link>
			) }
		</Group>
	)
}
