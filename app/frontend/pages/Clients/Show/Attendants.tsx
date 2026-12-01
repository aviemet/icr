import { ClientAttendants } from "@/domains/Clients/Attendants"

import { type ShowClientProps } from "."

const Attendants = ({ client }: ShowClientProps) => {
	return <ClientAttendants client={ client } />
}

export default Attendants
