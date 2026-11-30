import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form } from "@/components/Form"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { DueDate } from "./DueDate"
import { Payroll } from "./Payroll"

interface ScheduleFormProps {
	settings: Schema.Setting
}

export function ScheduleForm({ settings }: ScheduleFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsPayrollSchedule() }
			method="patch"
			initialData={ { settings } }
		>
			<SettingsPageHeader
				title={ t("views.settings.payroll.schedule.title") }
				description={ t("views.settings.payroll.schedule.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.payroll.schedule.period_band_title") }
					description={ t("views.settings.payroll.schedule.period_band_description") }
				>
					<Grid>
						<Payroll />
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.settings.payroll.schedule.due_date_band_title") }
					description={ t("views.settings.payroll.schedule.due_date_band_description") }
				>
					<Grid>
						<DueDate />
					</Grid>
				</FormBand>
			</FormBandStack>
		</Form>
	)
}
