import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Link } from "@/components"
import { type Breadcrumb } from "@/components/Breadcrumbs"
import { Form } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { DEFAULT_SERVICE_TYPE_SLUG } from "@/domains/Clients/schedule/EventForm/defaultServiceTypeSlug"
import { FormBand, FormBandStack, RecordFormPage } from "@/features"

import {
	patternEntryAttributes,
	serializerEntriesToDrafts,
	type PatternEntryDraft,
} from "./entryEventMapping"
import { TemplatePatternCalendar } from "./TemplatePatternCalendar"

type FormData = {
	shift_template: {
		name: string
	}
}

const SHIFT_TEMPLATE_FORM_ID = "shift-template-form"

interface ShiftTemplateFormPageProps {
	title: string
	description: string
	breadcrumbs: Breadcrumb[]
	method: "post" | "put"
	action: string
	initialName: string
	submitLabel: string
	cancelRoute: string
	previewClient?: Schema.ClientsSchedule
	memberClients?: Schema.ClientsSchedule[]
	directors: Schema.EmployeesPersisted[]
	entries?: Schema.ShiftTemplatesEdit["shift_template_entries"]
	defaultClientIds: string[]
}

export function ShiftTemplateFormPage({
	title,
	description,
	breadcrumbs,
	method,
	action,
	initialName,
	submitLabel,
	cancelRoute,
	previewClient,
	memberClients,
	directors,
	entries: serializerEntries,
	defaultClientIds,
}: ShiftTemplateFormPageProps) {
	const { t } = useTranslation()
	const [entries, setEntries] = useState<PatternEntryDraft[]>(() => (
		serializerEntries
			? serializerEntriesToDrafts(serializerEntries, DEFAULT_SERVICE_TYPE_SLUG, defaultClientIds)
			: []
	))

	return (
		<RecordFormPage
			title={ title }
			description={ description }
			breadcrumbs={ breadcrumbs }
		>
			<FormBandStack>
				<Form<FormData>
					id={ SHIFT_TEMPLATE_FORM_ID }
					method={ method }
					action={ action }
					initialData={ {
						shift_template: {
							name: initialName,
						},
					} }
					submitWith={ async (data) => {
						const payload = {
							shift_template: {
								name: data.shift_template.name,
								shift_template_entries_attributes: patternEntryAttributes(entries),
							},
						}
						if(method === "put") {
							router.put(action, payload)
							return
						}
						router.post(action, payload)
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
							memberClients={ memberClients }
							directors={ directors }
							entries={ entries }
							onChange={ setEntries }
						/>
					</FormBand>
				) }

				<Group justify="flex-end">
					<Link
						href={ cancelRoute }
						as="button"
						buttonProps={ { variant: "default" } }
					>
						{ t("views.common.actions.cancel") }
					</Link>
					<Button type="submit" form={ SHIFT_TEMPLATE_FORM_ID }>
						{ submitLabel }
					</Button>
				</Group>
			</FormBandStack>
		</RecordFormPage>
	)
}
