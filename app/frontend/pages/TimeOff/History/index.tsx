import { TimeOffHistoryBoard } from "@/domains/TimeOff/TimeOffHistoryBoard"
import { withLayout } from "@/lib"

export interface TimeOffHistoryProps {
	requests: Schema.TimeOffRequestsIndex[]
	current_employee_id?: string
}

const TimeOffHistory = ({
	requests,
	current_employee_id,
}: TimeOffHistoryProps) => {
	return (
		<TimeOffHistoryBoard
			requests={ requests }
			currentEmployeeId={ current_employee_id }
		/>
	)
}

export default withLayout(TimeOffHistory, "app")
