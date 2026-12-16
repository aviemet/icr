import { EmployeeHiring } from "@/domains/Employees/Hiring"

import { type ShowApplicantProps } from "."

const Hiring = ({ employee }: ShowApplicantProps) => {
	return <EmployeeHiring employee={ employee } />
}

export default Hiring
