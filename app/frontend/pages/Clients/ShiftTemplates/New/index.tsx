import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import {
	type PatternEntryDraft,
} from "@/domains/Clients/ShiftTemplates/entryEventMapping"
import { TemplatePatternCalendar } from "@/domains/Clients/ShiftTemplates/TemplatePatternCalendar"
import { FormBand, FormBandStack, RecordFormPage } from "@/features"
import { Routes } from "@/lib"

type NewShiftTemplateProps = {
	client: Schema.ClientsShow
	shift_template: Schema.ShiftTemplatesFormData
	directors: Schema.EmployeesPersisted[]
}

type FormData = {
	shift_template: {
		name: string
		shift_template_entries_attributes: PatternEntryDraft[]
	}
}

const NewShiftTemplate = ({ client, shift_template, directors }: NewShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.new.title")
	const [entries, setEntries] = useState<PatternEntryDraft[]>([])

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
			<Form<FormData>
				method="post"
				action={ Routes.clientShiftTemplates(client.slug) }
				initialData={ {
					shift_template: {
						name: shift_template.name ?? "",
						shift_template_entries_attributes: [],
					},
				} }
				submitWith={ async (data) => {
					router.post(Routes.clientShiftTemplates(client.slug), {
						shift_template: {
							name: data.shift_template.name,
							shift_template_entries_attributes: entries,
						},
					})
				} }
			>
				<FormBandStack>
					<FormBand title={ t("views.shift_templates.form.name") }>
						<TextInput name="shift_template.name" />
					</FormBand>

					<FormBand title={ t("views.shift_templates.index.title") }>
						<TemplatePatternCalendar
							client={ client }
							directors={ directors }
							entries={ entries }
							onChange={ setEntries }
						/>
					</FormBand>

					<Group justify="flex-end">
						<Submit>{ t("views.shift_templates.form.create") }</Submit>
					</Group>
				</FormBandStack>
			</Form>
		</RecordFormPage>
	)
}

export default NewShiftTemplate
