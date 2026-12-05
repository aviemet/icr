import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form } from "@/components/Form"
import { Switch } from "@/components/Inputs"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { SettingsSaveButton } from "@/domains/Settings/SettingsSaveButton"
import { FormBand, FormBandStack } from "@/features"
import { Routes } from "@/lib"

interface NotificationsFormProps {
	settings: Schema.Setting
}

export function NotificationsForm({ settings }: NotificationsFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsNotifications() }
			method="patch"
			initialData={ { settings } }
		>
			<SettingsPageHeader
				title={ t("views.settings.notifications.title") }
				description={ t("views.settings.notifications.description") }
				actions={ <SettingsSaveButton /> }
			/>

			<FormBandStack>
				<FormBand
					title={ t("views.settings.notifications.email_band_title") }
					description={ t("views.settings.notifications.email_band_description") }
				>
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 8, md: 6 } }>
							<Switch
								name="settings.notifications_payroll_approval_reminders"
								label={ t("views.settings.notifications.payroll_approval_reminders.label") }
								description={ t("views.settings.notifications.payroll_approval_reminders.description") }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 8, md: 6 } }>
							<Switch
								name="settings.notifications_schedule_alerts"
								label={ t("views.settings.notifications.schedule_alerts.label") }
								description={ t("views.settings.notifications.schedule_alerts.description") }
							/>
						</Grid.Col>
					</Grid>
				</FormBand>
			</FormBandStack>
		</Form>
	)
}
