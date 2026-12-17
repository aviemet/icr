import { ApplicantContacts } from "@/domains/Applicants/Contacts"

import { type ShowApplicantProps } from "."

const Contacts = ({ employee }: ShowApplicantProps) => {
	return <ApplicantContacts employee={ employee } />
}

export default Contacts
