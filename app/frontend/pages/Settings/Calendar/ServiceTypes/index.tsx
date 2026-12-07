import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { ServiceTypes } from "@/domains/Settings/Calendar/ServiceTypes"
import { SpecialEvents } from "@/domains/Settings/Calendar/ServiceTypes/SpecialEvents"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBandStack } from "@/features"
import { withLayout } from "@/lib"

export interface CalendarServiceTypesSettingsProps {
	service_types: Schema.ServiceTypesIndex[]
	settings: Schema.Setting
}

const CalendarServiceTypesSettings = ({ service_types, settings }: CalendarServiceTypesSettingsProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.calendar.service_types_title") }
				description={ t("views.settings.calendar.service_types_description") }
			/>
			<FormBandStack>
				<ServiceTypes service_types={ service_types } />
				<SpecialEvents settings={ settings } />
			</FormBandStack>
		</Box>
	)
}

export default withLayout(CalendarServiceTypesSettings, "settings")
