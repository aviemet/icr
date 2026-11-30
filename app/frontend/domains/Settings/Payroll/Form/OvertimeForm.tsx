import { useTranslation } from "react-i18next"

import { Form } from "@/components/Form"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { Routes } from "@/lib"

import { Overtime } from "./Overtime"

interface OvertimeFormProps {
	settings: Schema.Setting
}

export function OvertimeForm({ settings }: OvertimeFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsPayrollOvertime() }
			method="patch"
			initialData={ { settings } }
		>
			<SettingsPageHeader
				title={ t("views.settings.payroll.overtime.title") }
				description={ t("views.settings.payroll.overtime.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<Overtime />
		</Form>
	)
}
