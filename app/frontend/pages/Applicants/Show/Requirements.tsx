import { EmployeeRequirements, type RequirementFulfillmentsPayload } from "@/domains/Employees/Requirements"

interface RequirementsProps {
	fulfillments: RequirementFulfillmentsPayload
}

const Requirements = ({ fulfillments }: RequirementsProps) => {
	return <EmployeeRequirements fulfillments={ fulfillments } />
}

export default Requirements
