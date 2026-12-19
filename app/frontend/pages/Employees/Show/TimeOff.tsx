import { EmployeeTimeOff } from "@/domains/Employees/TimeOff"

import { type ShowEmployeeProps } from "."

const TimeOff = ({
	employee,
	time_off_requests = [],
	can_approve_time_off = false,
	can_create_time_off = false,
	can_record_time_off = false,
	current_employee_id,
}: ShowEmployeeProps) => {
	return (
		<EmployeeTimeOff
			employee={ employee }
			requests={ time_off_requests }
			canApprove={ can_approve_time_off }
			canCreate={ can_create_time_off }
			canRecord={ can_record_time_off }
			currentEmployeeId={ current_employee_id }
		/>
	)
}

export default TimeOff
