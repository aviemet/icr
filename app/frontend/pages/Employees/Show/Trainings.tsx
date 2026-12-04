import { EmployeeTrainings } from "@/domains/Employees/Trainings"

import { type ShowEmployeeProps } from "."

const Trainings = ({
	employee,
	training_options = [],
	can_complete_trainings = false,
}: ShowEmployeeProps) => {
	return (
		<EmployeeTrainings
			employee={ employee }
			trainingOptions={ training_options }
			canCompleteTrainings={ can_complete_trainings }
		/>
	)
}

export default Trainings
