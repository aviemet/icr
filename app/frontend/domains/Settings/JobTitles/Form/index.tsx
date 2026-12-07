import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { RichText, TextInput } from "@/components/Inputs"
import { DepartmentsDropdown } from "@/components/Inputs/Dropdowns"
import { type HTTPVerb } from "@/lib"

import { emptyPermissions, type JobTitleFormData } from "./formData"
import { PermissionsSection } from "./PermissionsSection"

export interface JobTitleFormProps {
	to: string
	method?: HTTPVerb
	job_title: Schema.EmployeeJobTitlesFormData | Schema.EmployeeJobTitlesEdit
	permissions?: JobTitleFormData["permissions"]
}

export function JobTitleForm({
	method = "post",
	job_title,
	permissions,
	to,
	...props
}: JobTitleFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ to }
			method={ method }
			railsAttributes={ false }
			initialData={ {
				job_title,
				permissions: permissions ?? emptyPermissions.permissions,
			} }
			{ ...props }
		>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<TextInput name="job_title.name" label={ t("views.settings.job_titles.title_label") } />
				</Grid.Col>

				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<DepartmentsDropdown
						name="job_title.department_id"
						label={ t("views.settings.job_titles.department") }
					/>
				</Grid.Col>

				<Grid.Col span={ 12 }>
					<RichText name="job_title.description" label={ t("views.common.status.description") } />
				</Grid.Col>

				<PermissionsSection />

				<Grid.Col span={ 12 }>
					<Submit>
						{ job_title.id
							? t("views.settings.job_titles.update")
							: t("views.settings.job_titles.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
