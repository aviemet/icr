import { FormBandStack } from "@/features"

import { ServiceLogsPanel } from "./ServiceLogsPanel"
import { SopGuidePanel } from "./SopGuidePanel"

interface ClientServicePlanningPanelProps {
	client: Schema.ClientsShow
}

export function ClientServicePlanningPanel({ client }: ClientServicePlanningPanelProps) {
	return (
		<FormBandStack>
			<SopGuidePanel client={ client } />
			<ServiceLogsPanel client={ client } />
		</FormBandStack>
	)
}
