import { useTranslation } from "react-i18next"

import { Box, Button, Link } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { DepartmentTable } from "@/domains/Settings/Departments/Table"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { Routes, withLayout } from "@/lib"


interface DepartmentIndexProps {
	departments: Schema.EmployeeDepartmentsIndex[]
}

const DepartmentsIndex = ({ departments }: DepartmentIndexProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.departments.title") }
				description={ t("views.settings.departments.description") }
				actions={
					<Button
						component={ Link }
						href={ Routes.newSettingsDepartment() }
						leftSection={ <PlusIcon size={ 16 } /> }
					>
						{ t("views.settings.departments.new") }
					</Button>
				}
			/>
			<DepartmentTable records={ departments } />
		</Box>
	)
}

export default withLayout(DepartmentsIndex, "settings")
