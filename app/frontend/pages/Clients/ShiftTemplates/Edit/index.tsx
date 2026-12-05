import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { ApplyTemplateModal } from "@/domains/Clients/ShiftTemplates/ApplyTemplateModal"
import {
	serializerEntriesToDrafts,
	type PatternEntryDraft,
} from "@/domains/Clients/ShiftTemplates/entryEventMapping"
import { TemplatePatternCalendar } from "@/domains/Clients/ShiftTemplates/TemplatePatternCalendar"
import { FormBand, FormBandStack, RecordFormPage } from "@/features"
import { Routes } from "@/lib"

type EditShiftTemplateProps = {
	client: Schema.ClientsShow
	shift_template: Schema.ShiftTemplatesEdit
	directors: Schema.EmployeesPersisted[]
}

const DEFAULT_SERVICE_TYPE_SLUG = "regular"

type FormData = {
	shift_template: {
		name: string
		shift_template_entries_attributes: PatternEntryDraft[]
	}
}

const EditShiftTemplate = ({ client, shift_template, directors }: EditShiftTemplateProps) => {
	const { t } = useTranslation()
	const title = t("views.shift_templates.edit.title")
	const [entries, setEntries] = useState<PatternEntryDraft[]>(() => (
		serializerEntriesToDrafts(shift_template.shift_template_entries, DEFAULT_SERVICE_TYPE_SLUG)
	))

	return (
		<RecordFormPage
			title={ title }
			description={ client.full_name }
			breadcrumbs={ [
				{ title: t("views.clients.index.title"), href: Routes.clients() },
				{ title: client.full_name, href: Routes.client(client.slug, { tab: "templates" }) },
				{ title },
			] }
			actions={
				<ApplyTemplateModal
					clientSlug={ client.slug }
					templateId={ shift_template.id }
					trigger={
						<Button variant="light">
							{ t("views.shift_templates.index.apply") }
						</Button>
					}
				/>
			}
		>
			<Form<FormData>
				method="put"
				action={ Routes.clientShiftTemplate(client.slug, shift_template.id) }
				initialData={ {
					shift_template: {
						name: shift_template.name ?? "",
						shift_template_entries_attributes: entries,
					},
				} }
				submitWith={ async (data) => {
					router.put(Routes.clientShiftTemplate(client.slug, shift_template.id), {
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
						<Submit>{ t("views.shift_templates.form.update") }</Submit>
					</Group>
				</FormBandStack>
			</Form>
		</RecordFormPage>
	)
}

export default EditShiftTemplate
