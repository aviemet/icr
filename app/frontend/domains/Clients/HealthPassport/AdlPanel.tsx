import { useTranslation } from "react-i18next"

import { Group, Stack, Text } from "@/components"
import { Form, Submit } from "@/components/Form"
import { ShowEditPanel } from "@/features"
import { Routes } from "@/lib"
import { type HealthPassportActivity } from "@/types/HealthPassportActivity"

import { AdlActivityTable } from "./AdlActivityTable"
import { AdlEntryFields } from "./AdlEntryFields"
import { adlEntryDrafts } from "./healthPassportDrafts"

interface AdlPanelProps {
	client: Schema.ClientsShow
	title: string
	activities: readonly HealthPassportActivity[]
	canUpdate: boolean
	editing: boolean
	onEdit: () => void
	onCancel: () => void
}

export function AdlPanel({
	client,
	title,
	activities,
	canUpdate,
	editing,
	onEdit,
	onCancel,
}: AdlPanelProps) {
	const { t } = useTranslation()
	const entries = client.health_passport?.adl_entries

	return (
		<ShowEditPanel
			title={ title }
			canUpdate={ canUpdate }
			editing={ editing }
			onEdit={ onEdit }
			onCancel={ onCancel }
			view={ <AdlActivityTable entries={ entries } activities={ activities } /> }
			edit={ (
				<Form
					action={ Routes.clientHealthPassport(client.slug) }
					method="put"
					onSuccess={ onCancel }
					initialData={ { health_passport: { adl_entries: adlEntryDrafts(entries, activities) } } }
				>
					<Stack gap="sm">
						<Text size="sm" c="dimmed">{ t("views.clients.show.health_passport.levels_hint") }</Text>
						{ activities.map((activity, index) => (
							<AdlEntryFields key={ activity } index={ index } activity={ activity } />
						)) }
					</Stack>
					<Group justify="flex-end" mt="md">
						<Submit>{ t("views.common.actions.save") }</Submit>
					</Group>
				</Form>
			) }
		/>
	)
}
