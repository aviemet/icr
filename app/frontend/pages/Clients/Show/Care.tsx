import { ClientCareServices } from "@/domains/Clients/CareServices"

import { type ShowClientProps } from "."

const Care = ({ client, facilitator_options = [] }: ShowClientProps) => {
	return (
		<ClientCareServices
			client={ client }
			facilitatorOptions={ facilitator_options }
		/>
	)
}

export default Care
