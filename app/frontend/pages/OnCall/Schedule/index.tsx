import { ScheduleBoard } from "@/domains/OnCall/ScheduleBoard"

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

export default OnCallSchedulePage
