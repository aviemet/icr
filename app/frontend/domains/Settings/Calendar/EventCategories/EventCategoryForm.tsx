import { useTranslation } from "react-i18next"

import { Button, Group, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Switch, TextInput, Textarea } from "@/components/Inputs"
import { Routes, type HTTPVerb } from "@/lib"

export type EventCategoryFormValues = {
	name: string
	description: string
	counts_toward_coverage: boolean
}

type EventCategoryFormData = {
	category: EventCategoryFormValues
}

interface EventCategoryFormProps {
	category?: Schema.Category
	onCancel: () => void
}

export function toFormValues(category?: Schema.Category): EventCategoryFormValues {
	return {
		name: category?.name ?? "",
		description: category?.description ?? "",
		counts_toward_coverage: category?.counts_toward_coverage ?? false,
	}
}

export function EventCategoryForm({ category, onCancel }: EventCategoryFormProps) {
	const { t } = useTranslation()
	const slug = category?.slug
	const isEdit = category !== undefined && slug !== undefined
	const values = toFormValues(category)
	const initialData: EventCategoryFormData = { category: values }
	const method: HTTPVerb = isEdit ? "patch" : "post"

	return (
		<Form<EventCategoryFormData>
			action={ isEdit ? Routes.settingsEventCategory(slug) : Routes.settingsEventCategories() }
			method={ method }
			initialData={ initialData }
			railsAttributes={ false }
		>
			<Stack>
				<TextInput
					name="category.name"
					label={ t("views.settings.calendar.event_categories_name_label") }
					placeholder={ t("views.settings.calendar.event_categories_name_placeholder") }
					defaultValue={ values.name }
					required
				/>
				<Textarea
					name="category.description"
					label={ t("views.settings.calendar.event_categories_description_label") }
					defaultValue={ values.description }
				/>
				<Switch
					name="category.counts_toward_coverage"
					label={ t("views.settings.calendar.event_categories_counts_toward_coverage") }
					defaultChecked={ values.counts_toward_coverage }
				/>
				<Group>
					<Submit>
						{ isEdit
							? t("views.settings.calendar.event_categories_save_update")
							: t("views.settings.calendar.event_categories_save_create") }
					</Submit>
					<Button variant="subtle" onClick={ onCancel }>
						{ t("views.settings.calendar.event_categories_cancel") }
					</Button>
				</Group>
			</Stack>
		</Form>
	)
}
