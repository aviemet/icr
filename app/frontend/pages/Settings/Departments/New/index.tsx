import { DepartmentForm } from "@/domains/Settings/Departments/Form"
import { RecordFormPage } from "@/features"
import { Routes, withLayout } from "@/lib"

interface NewDepartmentProps {
	department: Schema.EmployeeDepartmentsFormData
}

const NewDepartment = ({ ...data }: NewDepartmentProps) => {
	const title = "New Department"

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: "Departments", href: Routes.settingsDepartments() },
				{ title: "New Department" },
			] }
		>
			<DepartmentForm to={ Routes.settingsDepartments() } { ...data } />
		</RecordFormPage>
	)
}

export default withLayout(NewDepartment, "settings")
