import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib"

type ShiftTemplateFormData = {
	shift_template: Schema.ShiftTemplatesFormData
}

export interface ShiftTemplateFormProps {
	to: string
	method?: HTTPVerb
	shift_template: Schema.ShiftTemplatesFormData
}

export function ShiftTemplateForm({ method = "post", to, shift_template, ...props }: ShiftTemplateFormProps) {
	const { t } = useTranslation()

	return (
		<Form<ShiftTemplateFormData>
			action={ to }
			initialData={ { shift_template } }
			method={ method }
			{ ...props }
		>
			<Grid>
				<Grid.Col>
					<TextInput name="shift_template.name" label={ t("views.shift_templates.form.name") } />
				</Grid.Col>
				<Grid.Col>
					<TextInput name="shift_template.client" label={ t("views.shift_templates.form.client") } />
				</Grid.Col>

				<Grid.Col>
					<Submit>
						{ shift_template.id
							? t("views.shift_templates.form.update")
							: t("views.shift_templates.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
