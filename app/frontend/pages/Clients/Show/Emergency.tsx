import { EmergencyPlanBoard } from "@/domains/Clients/EmergencyPlan"

import { type ShowClientProps } from "."

const Emergency = ({ client }: ShowClientProps) => {
	return <EmergencyPlanBoard client={ client } />
}

export default Emergency
