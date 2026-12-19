import { HealthPassportBoard } from "@/domains/Clients/HealthPassport"

import { type ShowClientProps } from "."

const HealthPassport = ({ client, matching_tag_options = [] }: ShowClientProps) => {
	return <HealthPassportBoard client={ client } matchingTagOptions={ matching_tag_options } />
}

export default HealthPassport
