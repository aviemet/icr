import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Select, Switch, Textarea, TextInput } from "@/components/Inputs"
import { Routes } from "@/lib"

interface ComplianceFormTemplateFormProps {
	formTemplate: Schema.ComplianceFormTemplatesShow
}

export function ComplianceFormTemplateForm({ formTemplate }: ComplianceFormTemplateFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsComplianceFormTemplate(formTemplate.slug) }
			method="put"
			initialData={ {
				form_template: {
					name: formTemplate.name,
					description: formTemplate.description ?? "",
					cadence: formTemplate.cadence,
					subject_type: formTemplate.subject_type,
					active: formTemplate.active,
				},
			} }
		>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<TextInput name="form_template.name" label={ t("views.common.status.name") } required />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea name="form_template.description" label={ t("views.common.status.description") } minRows={ 2 } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="form_template.cadence"
						label={ t("views.settings.compliance_form_templates.cadence") }
						options={ [
							{ value: "quarterly", label: t("views.settings.compliance_form_templates.cadence_quarterly") },
							{ value: "ad_hoc", label: t("views.settings.compliance_form_templates.cadence_ad_hoc") },
						] }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="form_template.subject_type"
						label={ t("views.settings.compliance_form_templates.subject") }
						options={ [
							{ value: "household", label: t("views.settings.compliance_form_templates.subject_household") },
							{ value: "client", label: t("views.settings.compliance_form_templates.subject_client") },
						] }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Switch name="form_template.active" label={ t("views.common.status.active") } />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Submit>{ t("views.settings.compliance_form_templates.save") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
