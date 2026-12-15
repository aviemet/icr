import { TimeOffReviewBoard } from "@/domains/TimeOff/TimeOffReviewBoard"
import { withLayout } from "@/lib"

export interface TimeOffShowProps {
	time_off_request: Schema.TimeOffRequestsIndex
	can_approve: boolean
}

const TimeOffShow = ({
	time_off_request,
	can_approve,
}: TimeOffShowProps) => {
	return (
		<TimeOffReviewBoard
			timeOffRequest={ time_off_request }
			canApprove={ can_approve }
		/>
	)
}

export default withLayout(TimeOffShow, "app")
