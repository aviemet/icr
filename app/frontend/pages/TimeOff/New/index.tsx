import { TimeOffNewBoard } from "@/domains/TimeOff/TimeOffNewBoard"
import { withLayout } from "@/lib"

export interface TimeOffNewProps {
	record_leave: boolean
	managed_employees: Schema.EmployeesPersisted[]
	can_create_for_others: boolean
	current_employee_id?: string
	selected_employee_id?: string
}

const TimeOffNew = ({
	record_leave,
	managed_employees,
	can_create_for_others,
	selected_employee_id,
}: TimeOffNewProps) => {
	return (
		<TimeOffNewBoard
			recordLeave={ record_leave }
			managedEmployees={ managed_employees }
			canCreateForOthers={ can_create_for_others }
			selectedEmployeeId={ selected_employee_id }
		/>
	)
}

export default withLayout(TimeOffNew, "app")
