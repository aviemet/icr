import { Group, Stack, Text, Title } from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { Routes, withLayout } from "@/lib"

interface ShowDepartmentProps {
	department: Schema.EmployeeDepartmentsShow
	job_titles: Schema.EmployeeJobTitlesIndex[]
}

const ShowDepartment = ({ department, job_titles }: ShowDepartmentProps) => {
	const title = String(department.name || "Department")
	const description = department.description ? String(department.description) : title

	return (
		<Stack gap="lg">
			<SettingsPageHeader
				title={ title }
				description={ description }
				actions={ (
					<Group gap="xs">
						<EditButton href={ Routes.editSettingsDepartment(String(department.slug)) } label={ title } />
						<DeleteButton href={ Routes.settingsDepartment(String(department.slug)) } label={ title } />
					</Group>
				) }
			/>
			<Title order={ 4 }>Job Titles</Title>
			{ job_titles.length === 0
				? <Text size="sm" c="dimmed">No job titles in this department.</Text>
				: job_titles.map(jobTitle => (
					<Text key={ String(jobTitle.id) }>
						{ String(jobTitle.name) }
					</Text>
				)) }
		</Stack>
	)
}

export default withLayout(ShowDepartment, "settings")
