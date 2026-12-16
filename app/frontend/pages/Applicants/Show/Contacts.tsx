import { EmployeeContacts } from "@/domains/Employees/Contacts"

import { type ShowApplicantProps } from "."

const Contacts = ({ employee }: ShowApplicantProps) => {
	return <EmployeeContacts employee={ employee } />
}

export default Contacts
