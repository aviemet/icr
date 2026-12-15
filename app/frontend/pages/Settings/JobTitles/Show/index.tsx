import { Stack, Table } from "@/components"
import { EditButton } from "@/components/Button"
import { EmployeeTable } from "@/domains/Employees/Table"
import { type JobTitleFormData } from "@/domains/Settings/JobTitles/Form/formData"
import { JobTitlePermissionsTable } from "@/domains/Settings/JobTitles/PermissionsTable"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { Routes, withLayout } from "@/lib"

interface ShowJobTitleProps {
	job_title: Schema.EmployeeJobTitlesShow
	permissions: JobTitleFormData["permissions"]
	employees: Schema.EmployeesIndex[]
}

const ShowJobTitle = ({ job_title, permissions, employees }: ShowJobTitleProps) => {
	const title = String(job_title.name || "Job Title")
	const description = typeof job_title.description === "string" ? job_title.description : title

	return (
		<Stack gap="lg">
			<SettingsPageHeader
				title={ title }
				description={ description }
				actions={ <EditButton href={ Routes.editSettingsJobTitle(String(job_title.slug)) } label={ title } /> }
			/>
			<JobTitlePermissionsTable permissions={ permissions } />
			<Table.Section>
				<Table.Provider
					selectable
					model="employees"
				>
					<EmployeeTable records={ employees } model="employees" />

					<Table.Pagination />
				</Table.Provider>
			</Table.Section>
		</Stack>
	)
}

export default withLayout(ShowJobTitle, "settings")
