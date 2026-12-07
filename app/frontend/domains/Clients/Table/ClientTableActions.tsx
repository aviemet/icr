import { Group } from "@/components"
import { EditButton, ScheduleButton } from "@/components/Button"
import { Routes } from "@/lib"

interface ClientTableActionsProps {
	client: Schema.ClientsIndex
	canUpdate?: boolean
}

export function ClientTableActions({ client, canUpdate = false }: ClientTableActionsProps) {
	const scheduleHref = client.household
		? Routes.scheduleHousehold(client.household.slug)
		: Routes.scheduleClient(client.slug)

	return (
		<Group wrap="nowrap" gap="xs">
			{ canUpdate && (
				<EditButton href={ Routes.editClient(client.slug) } />
			) }
			<ScheduleButton href={ scheduleHref } />
		</Group>
	)
}
