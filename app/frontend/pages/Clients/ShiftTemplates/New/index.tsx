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
	client: Schema.ClientsShow
	household_members?: Schema.ClientsShow[]
	shift_template: Schema.ShiftTemplatesFormData
	directors: Schema.EmployeesPersisted[]
}

type FormData = {
	shift_template: {
		name: string
	}
}

const SHIFT_TEMPLATE_FORM_ID = "shift-template-form"

const NewShiftTemplate = ({ client, household_members = [], shift_template, directors }: NewShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.new.title")
	const [entries, setEntries] = useState<PatternEntryDraft[]>([])
	const memberClients = household_members.length > 0 ? household_members : undefined

	return (
		<RecordFormPage
			title={ title }
			description={ client.full_name }
			breadcrumbs={ [
				{ title: t("views.clients.index.title"), href: Routes.clients() },
				{ title: client.full_name, href: Routes.client(client.slug, { tab: "templates" }) },
				{ title },
			] }
		>
			<FormBandStack>
				<Form<FormData>
					id={ SHIFT_TEMPLATE_FORM_ID }
					method="post"
					action={ Routes.clientShiftTemplates(client.slug) }
					initialData={ {
						shift_template: {
							name: shift_template.name ?? "",
						},
					} }
					submitWith={ async (data) => {
						router.post(Routes.clientShiftTemplates(client.slug), {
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

				<FormBand title={ t("views.shift_templates.index.title") }>
					<TemplatePatternCalendar
						client={ client }
						memberClients={ memberClients }
						directors={ directors }
						entries={ entries }
						onChange={ setEntries }
					/>
				</FormBand>

				<Group justify="flex-end">
					<Button type="submit" form={ SHIFT_TEMPLATE_FORM_ID }>
						{ t("views.shift_templates.form.create") }
					</Button>
				</Group>
			</FormBandStack>
		</RecordFormPage>
	)
}

export default NewShiftTemplate
