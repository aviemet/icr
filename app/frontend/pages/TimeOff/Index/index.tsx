import { TimeOffHomeBoard } from "@/domains/TimeOff/TimeOffHomeBoard"
import { withLayout } from "@/lib"

export interface TimeOffIndexProps {
	my_requests: Schema.TimeOffRequestsIndex[]
	team_requests: Schema.TimeOffRequestsIndex[]
	current_employee_id?: string
	can_approve: boolean
	can_create: boolean
	can_record_leave: boolean
	show_team_panel: boolean
}

const TimeOffIndex = ({
	my_requests,
	team_requests,
	current_employee_id,
	can_approve,
	can_create,
	can_record_leave,
	show_team_panel,
}: TimeOffIndexProps) => {
	return (
		<TimeOffHomeBoard
			myRequests={ my_requests }
			teamRequests={ team_requests }
			currentEmployeeId={ current_employee_id }
			canApprove={ can_approve }
			canCreate={ can_create }
			canRecordLeave={ can_record_leave }
			showTeamPanel={ show_team_panel }
		/>
	)
}

export default withLayout(TimeOffIndex, "app")
