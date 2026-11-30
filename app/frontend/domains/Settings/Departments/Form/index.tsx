import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { RichText, TextInput } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib"

export interface DepartmentFormProps {
	to: string
	method?: HTTPVerb
	department: Schema.EmployeeDepartmentsFormData | Schema.EmployeeDepartmentsEdit
}

export function DepartmentForm({ method = "post", department, to, ...props }: DepartmentFormProps) {
	return (
		<Form
			action={ to }
			method={ method }
			initialData={ { department } }
			{ ...props }
		>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
					<TextInput name="department.name" label="Name" required />
				</Grid.Col>

				<Grid.Col span={ 12 }>
					<RichText name="department.description" label="Description" />
				</Grid.Col>

				<Grid.Col span={ 12 }>
					<Submit>{ department.id ? "Update" : "Create" } Department</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
