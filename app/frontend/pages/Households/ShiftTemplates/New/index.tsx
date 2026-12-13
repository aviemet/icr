import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group } from "@/components"
import { Form } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import {
	patternEntryAttributes,
	type PatternEntryDraft,
} from "@/domains/Clients/ShiftTemplates/entryEventMapping"
import { TemplatePatternCalendar } from "@/domains/Clients/ShiftTemplates/TemplatePatternCalendar"
import { FormBand, FormBandStack, RecordFormPage } from "@/features"
import { Routes } from "@/lib"

type NewShiftTemplateProps = {
	household: Schema.HouseholdsShow
	household_members: Schema.ClientsShow[]
	shift_template: Schema.ShiftTemplatesFormData
	directors: Schema.EmployeesPersisted[]
}

type FormData = {
	shift_template: {
		name: string
	}
}

const SHIFT_TEMPLATE_FORM_ID = "shift-template-form"

const NewHouseholdShiftTemplate = ({
	household,
	household_members: householdMembers,
	shift_template,
	directors,
}: NewShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.new.title")
	const [entries, setEntries] = useState<PatternEntryDraft[]>([])
	const previewClient = householdMembers[0] ?? household.clients[0]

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
					method="post"
					action={ Routes.householdShiftTemplates(household.slug) }
					initialData={ {
						shift_template: {
							name: shift_template.name ?? "",
						},
					} }
					submitWith={ async (data) => {
						router.post(Routes.householdShiftTemplates(household.slug), {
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
						{ t("views.shift_templates.form.create") }
					</Button>
				</Group>
			</FormBandStack>
		</RecordFormPage>
	)
}

export default NewHouseholdShiftTemplate
