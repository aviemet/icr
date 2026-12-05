import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form } from "@/components/Form"
import { NumberInput, Switch } from "@/components/Inputs"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

interface SchedulingAlertsFormProps {
	settings: Schema.Setting
}

export function SchedulingAlertsForm({ settings }: SchedulingAlertsFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsCalendarSchedulingAlerts() }
			method="patch"
			initialData={ { settings } }
		>
			<SettingsPageHeader
				title={ t("views.settings.calendar_scheduling_alerts.title") }
				description={ t("views.settings.calendar_scheduling_alerts.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.calendar_scheduling_alerts.gap_band_title") }
					description={ t("views.settings.calendar_scheduling_alerts.gap_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 8, md: 6 } }>
							<Switch
								name="settings.schedule_gap_alerts_enabled"
								label={ t("views.settings.calendar_scheduling_alerts.gap_enabled.label") }
								description={ t("views.settings.calendar_scheduling_alerts.gap_enabled.description") }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
							<NumberInput
								name="settings.schedule_gap_alert_minutes"
								label={ t("views.settings.calendar_scheduling_alerts.gap_minutes.label") }
								description={ t("views.settings.calendar_scheduling_alerts.gap_minutes.description") }
								min={ 0 }
								max={ 1440 }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>

				<FormBand
					title={ t("views.settings.calendar_scheduling_alerts.overtime_band_title") }
					description={ t("views.settings.calendar_scheduling_alerts.overtime_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 8, md: 6 } }>
							<Switch
								name="settings.schedule_overtime_alerts_enabled"
								label={ t("views.settings.calendar_scheduling_alerts.overtime_enabled.label") }
								description={ t("views.settings.calendar_scheduling_alerts.overtime_enabled.description") }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>
			</FormBandStack>
		</Form>
	)
}
