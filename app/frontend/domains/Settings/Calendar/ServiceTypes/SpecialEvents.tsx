import { useTranslation } from "react-i18next"

import { FormBand } from "@/features"

import { SpecialEventsTable } from "./SpecialEventsTable"

interface SpecialEventsProps {
	settings: Schema.Setting
}

export function SpecialEvents({ settings }: SpecialEventsProps) {
	const { t } = useTranslation()

	return (
		<FormBand
			title={ t("views.settings.calendar.special_events_title") }
			description={ t("views.settings.calendar.special_events_description") }
		>
			<SpecialEventsTable settings={ settings } />
		</FormBand>
	)
}
