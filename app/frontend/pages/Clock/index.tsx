import { Box } from "@/components"
import { ClockEntryRecord, ClockShiftRecord, MissedVisitRecord } from "@/domains/Clock/clockApi"
import { ClockBoard } from "@/domains/Clock/ClockBoard"
import { withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

export interface ClockPageProps {
	today_shifts: ClockShiftRecord[]
	active_entry: ClockEntryRecord | null
	flagged_entries: ClockEntryRecord[]
	missed_visits: MissedVisitRecord[]
	revision_reasons: string[]
	geofence_radius_meters: number
}

const ClockPage = ({
	today_shifts,
	active_entry,
	flagged_entries,
	missed_visits,
	revision_reasons,
	geofence_radius_meters,
}: ClockPageProps) => {
	const { auth } = usePageProps()

	return (
		<Box>
			<ClockBoard
				userId={ auth.user.id }
				todayShifts={ today_shifts }
				activeEntry={ active_entry }
				flaggedEntries={ flagged_entries }
				missedVisits={ missed_visits }
				revisionReasons={ revision_reasons }
				geofenceRadiusMeters={ geofence_radius_meters }
			/>
		</Box>
	)
}

export default withLayout(ClockPage, "app")
