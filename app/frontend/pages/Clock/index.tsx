import { Box } from "@/components"
import { ClockEntryRecord, ClockShiftRecord } from "@/domains/Clock/clockApi"
import { ClockBoard } from "@/domains/Clock/ClockBoard"
import { withLayout } from "@/lib"

export interface ClockPageProps {
	today_shifts: ClockShiftRecord[]
	active_entry: ClockEntryRecord | null
	flagged_entries: ClockEntryRecord[]
	geofence_radius_meters: number
}

const ClockPage = ({ today_shifts, active_entry, flagged_entries, geofence_radius_meters }: ClockPageProps) => {
	return (
		<Box>
			<ClockBoard
				todayShifts={ today_shifts }
				activeEntry={ active_entry }
				flaggedEntries={ flagged_entries }
				geofenceRadiusMeters={ geofence_radius_meters }
			/>
		</Box>
	)
}

export default withLayout(ClockPage, "app")
