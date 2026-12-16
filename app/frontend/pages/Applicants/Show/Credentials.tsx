import { EmployeeCredentials } from "@/domains/Employees/Credentials"

import { type ShowApplicantProps } from "."

const Credentials = ({ employee }: ShowApplicantProps) => {
	return <EmployeeCredentials employee={ employee } />
}

export default Credentials
