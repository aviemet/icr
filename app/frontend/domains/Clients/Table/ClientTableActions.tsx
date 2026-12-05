import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { EditButton, ScheduleButton } from "@/components/Button"
import { HomeIcon } from "@/components/Icons"
import { Routes } from "@/lib"

interface ClientTableActionsProps {
	client: Schema.ClientsIndex
	canUpdate?: boolean
}

export function ClientTableActions({ client, canUpdate = false }: ClientTableActionsProps) {
	const { t } = useTranslation()

	return (
		<Group wrap="nowrap" gap="xs">
			{ canUpdate && (
				<EditButton href={ Routes.editClient(client.slug) } />
			) }
			<ScheduleButton href={ Routes.scheduleClient(client.slug) } />
			{ client.household && (
				<ScheduleButton
					href={ Routes.scheduleHousehold(client.household.slug) }
					label={ t("views.clients.table.household_schedule") }
					icon={ <HomeIcon size={ 14 } /> }
				/>
			) }
		</Group>
	)
}
