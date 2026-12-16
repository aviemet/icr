import { EmployeeDocuments } from "@/domains/Employees/Documents"

import { type ShowApplicantProps } from "."

const Documents = ({ employee }: ShowApplicantProps) => {
	return <EmployeeDocuments employee={ employee } />
}

export default Documents
