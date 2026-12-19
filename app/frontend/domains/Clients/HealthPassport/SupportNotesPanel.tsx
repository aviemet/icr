import { useTranslation } from "react-i18next"

import { Grid, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { DateInput, Textarea } from "@/components/Inputs"
import { DefinitionItem, DefinitionList, ShowEditPanel } from "@/features"
import { Routes } from "@/lib"

import { dateValue } from "./healthPassportDrafts"

const NOTE_FIELDS = [
	"distress_signs",
	"adls",
	"adaptive_supports",
	"behavior_supports",
	"routines",
	"risk_flags",
] as const

interface SupportNotesPanelProps {
	client: Schema.ClientsShow
	canUpdate: boolean
	editing: boolean
	onEdit: () => void
	onCancel: () => void
}

export function SupportNotesPanel({ client, canUpdate, editing, onEdit, onCancel }: SupportNotesPanelProps) {
	const { t } = useTranslation()
	const passport = client.health_passport

	return (
		<ShowEditPanel
			title={ t("views.clients.show.health_passport.support_notes") }
			canUpdate={ canUpdate }
			editing={ editing }
			onEdit={ onEdit }
			onCancel={ onCancel }
			view={ (
				<DefinitionList>
					<DefinitionItem
						label={ t("views.clients.show.health_passport.fields.reviewed_on") }
						value={ passport?.reviewed_on ? <DateTimeFormatter>{ passport.reviewed_on }</DateTimeFormatter> : null }
					/>
					{ NOTE_FIELDS.map(field => (
						<DefinitionItem
							key={ field }
							label={ t(`views.clients.show.health_passport.fields.${field}`) }
							value={ passport?.[field] }
							fullWidth
						/>
					)) }
				</DefinitionList>
			) }
			edit={ (
				<Form
					action={ Routes.clientHealthPassport(client.slug) }
					method="put"
					onSuccess={ onCancel }
					initialData={ {
						health_passport: {
							reviewed_on: dateValue(passport?.reviewed_on),
							distress_signs: passport?.distress_signs ?? "",
							adls: passport?.adls ?? "",
							adaptive_supports: passport?.adaptive_supports ?? "",
							behavior_supports: passport?.behavior_supports ?? "",
							routines: passport?.routines ?? "",
							risk_flags: passport?.risk_flags ?? "",
						},
					} }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<DateInput
								name="health_passport.reviewed_on"
								label={ t("views.clients.show.health_passport.fields.reviewed_on") }
							/>
						</Grid.Col>
						{ NOTE_FIELDS.map(field => (
							<Grid.Col key={ field } span={ 12 }>
								<Textarea
									name={ `health_passport.${field}` }
									label={ t(`views.clients.show.health_passport.fields.${field}`) }
									minRows={ 2 }
								/>
							</Grid.Col>
						)) }
					</Grid>
					<Group justify="flex-end" mt="md">
						<Submit>{ t("views.common.actions.save") }</Submit>
					</Group>
				</Form>
			) }
		/>
	)
}
