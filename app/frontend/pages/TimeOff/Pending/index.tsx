import { TimeOffPendingBoard } from "@/domains/TimeOff/TimeOffPendingBoard"
import { withLayout } from "@/lib"

export interface TimeOffPendingProps {
	team_requests: Schema.TimeOffRequestsIndex[]
	can_approve: boolean
}

const TimeOffPending = ({
	team_requests,
	can_approve,
}: TimeOffPendingProps) => {
	return (
		<TimeOffPendingBoard
			teamRequests={ team_requests }
			canApprove={ can_approve }
		/>
	)
}

export default withLayout(TimeOffPending, "app")
