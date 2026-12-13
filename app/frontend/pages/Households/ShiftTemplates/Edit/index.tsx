import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group } from "@/components"
import { Form } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import {
	patternEntryAttributes,
	serializerEntriesToDrafts,
	type PatternEntryDraft,
} from "@/domains/Clients/ShiftTemplates/entryEventMapping"
import { TemplatePatternCalendar } from "@/domains/Clients/ShiftTemplates/TemplatePatternCalendar"
import { FormBand, FormBandStack, RecordFormPage } from "@/features"
import { Routes } from "@/lib"

type EditShiftTemplateProps = {
	household: Schema.HouseholdsShow
	household_members: Schema.ClientsShow[]
	shift_template: Schema.ShiftTemplatesEdit
	directors: Schema.EmployeesPersisted[]
}

const DEFAULT_SERVICE_TYPE_SLUG = "regular"
const SHIFT_TEMPLATE_FORM_ID = "shift-template-form"

type FormData = {
	shift_template: {
		name: string
	}
}

const EditHouseholdShiftTemplate = ({
	household,
	household_members: householdMembers,
	shift_template,
	directors,
}: EditShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.edit.title")
	const previewClient = householdMembers[0] ?? household.clients[0]
	const defaultClientIds = householdMembers.map(member => member.id)
	const [entries, setEntries] = useState<PatternEntryDraft[]>(() => (
		serializerEntriesToDrafts(shift_template.shift_template_entries, DEFAULT_SERVICE_TYPE_SLUG, defaultClientIds)
	))

	return (
		<RecordFormPage
			title={ title }
			description={ household.name }
			breadcrumbs={ [
				{ title: t("views.households.index.title"), href: Routes.households() },
				{ title: household.name, href: Routes.household(household.slug, { tab: "templates" }) },
				{ title },
			] }
		>
			<FormBandStack>
				<Form<FormData>
					id={ SHIFT_TEMPLATE_FORM_ID }
					method="put"
					action={ Routes.householdShiftTemplate(household.slug, shift_template.id) }
					initialData={ {
						shift_template: {
							name: shift_template.name ?? "",
						},
					} }
					submitWith={ async (data) => {
						router.put(Routes.householdShiftTemplate(household.slug, shift_template.id), {
							shift_template: {
								name: data.shift_template.name,
								shift_template_entries_attributes: patternEntryAttributes(entries),
							},
						})
					} }
				>
					<FormBand title={ t("views.shift_templates.form.name") }>
						<TextInput name="shift_template.name" />
					</FormBand>
				</Form>

				{ previewClient && (
					<FormBand title={ t("views.shift_templates.index.title") }>
						<TemplatePatternCalendar
							client={ previewClient }
							memberClients={ householdMembers }
							directors={ directors }
							entries={ entries }
							onChange={ setEntries }
						/>
					</FormBand>
				) }

				<Group justify="flex-end">
					<Button type="submit" form={ SHIFT_TEMPLATE_FORM_ID }>
						{ t("views.shift_templates.form.update") }
					</Button>
				</Group>
			</FormBandStack>
		</RecordFormPage>
	)
}

export default EditHouseholdShiftTemplate
