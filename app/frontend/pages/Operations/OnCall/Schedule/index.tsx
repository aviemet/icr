import { ScheduleBoard } from "@/domains/OnCall/ScheduleBoard"
import { withLayout } from "@/lib"

interface OnCallSchedulePageProps {
	label: string
	handoff_time: string
	current: Schema.DashboardStatsOnCall | null
	periods: Schema.OnCallPeriod[]
}

const OnCallSchedulePage = ({ label, handoff_time, current, periods }: OnCallSchedulePageProps) => {
	return (
		<ScheduleBoard
			label={ label }
			handoffTime={ handoff_time }
			current={ current }
			periods={ periods }
		/>
	)
}

export default withLayout(OnCallSchedulePage, "operations")
