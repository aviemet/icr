import { useTranslation } from "react-i18next"

import { Section, Stack } from "@/components"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBandSection } from "@/features"

import { OnCallCurrentHolder } from "./OnCallCurrentHolder"
import { OnCallEnabledSwitch } from "./OnCallEnabledSwitch"
import { OnCallScheduleCalendar } from "./OnCallScheduleCalendar"
import { OnCallSettingsForm } from "./OnCallSettingsForm"
import { type OnCallSettingsPanel, type OnCallSettingValues } from "./settingsPanel"

interface OnCallSettingsProps {
	settings: OnCallSettingValues
	panel: OnCallSettingsPanel
}

export function OnCallSettings({ settings, panel }: OnCallSettingsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap={ 0 }>
			<SettingsPageHeader
				title={ t("views.on_call.settings.title") }
				description={ t("views.on_call.settings.description") }
				actions={ <OnCallEnabledSwitch enabled={ settings.on_call_enabled } /> }
			/>

			{ settings.on_call_enabled && (
				<Stack gap="md">
					<Section variant="panel">
						<FormBandSection
							title={ t("views.on_call.settings.schedule.title") }
							description={ t("views.on_call.settings.schedule.description") }
							aside={ <OnCallCurrentHolder current={ panel.current } /> }
						>
							<OnCallScheduleCalendar
								periods={ panel.periods }
								eligibleEmployees={ panel.eligible_employees }
								handoffTime={ settings.on_call_handoff_time }
							/>
						</FormBandSection>
					</Section>

					<Section variant="panel">
						<OnCallSettingsForm settings={ settings } panel={ panel } />
					</Section>
				</Stack>
			) }
		</Stack>
	)
}
