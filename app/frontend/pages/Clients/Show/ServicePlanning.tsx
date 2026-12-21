import { ClientServicePlanningPanel } from "@/domains/Clients/ServicePlanning"

interface ServicePlanningTabProps {
	client: Schema.ClientsShow
}

export default function ServicePlanning({ client }: ServicePlanningTabProps) {
	return <ClientServicePlanningPanel client={ client } />
}
