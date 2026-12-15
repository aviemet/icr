import { DepartmentForm } from "@/domains/Settings/Departments/Form"
import { RecordFormPage } from "@/features"
import { Routes, withLayout } from "@/lib"

interface EditDepartmentProps {
	department: Schema.EmployeeDepartmentsEdit
}

const EditDepartment = ({ department }: EditDepartmentProps) => {
	const title = `Edit ${String(department.name || "Department")}`

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: "Departments", href: Routes.settingsDepartments() },
				{ title: "Department", href: Routes.settingsDepartment(String(department.slug)) },
				{ title },
			] }
		>
			<DepartmentForm
				method="put"
				to={ Routes.settingsDepartment(String(department.slug)) }
				department={ department }
			/>
		</RecordFormPage>
	)
}

export default withLayout(EditDepartment, "settings")
