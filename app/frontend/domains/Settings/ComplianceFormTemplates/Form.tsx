import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Select, Switch, Textarea, TextInput } from "@/components/Inputs"
import { Routes } from "@/lib"

interface ComplianceFormTemplateFormProps {
	formTemplate: Schema.ComplianceFormTemplatesShow
}

export function ComplianceFormTemplateForm({ formTemplate }: ComplianceFormTemplateFormProps) {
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
					<TextInput name="form_template.name" label="Name" required />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea name="form_template.description" label="Description" minRows={ 2 } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="form_template.cadence"
						label="Cadence"
						options={ [
							{ value: "quarterly", label: "Quarterly" },
							{ value: "ad_hoc", label: "Ad hoc" },
						] }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Select
						name="form_template.subject_type"
						label="Subject"
						options={ [
							{ value: "household", label: "Household" },
							{ value: "client", label: "Client" },
						] }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<Switch name="form_template.active" label="Active" />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Submit>Save template</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
