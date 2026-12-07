import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { EventCategories } from "@/domains/Settings/Calendar/EventCategories/EventCategories"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBandStack } from "@/features"
import { withLayout } from "@/lib"


export interface CalendarEventCategoriesSettingsProps {
	categories: Schema.Category[]
}

const CalendarEventCategoriesSettings = ({ categories }: CalendarEventCategoriesSettingsProps) => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.calendar.event_categories_page_title") }
				description={ t("views.settings.calendar.event_categories_page_description") }
			/>
			<FormBandStack>
				<EventCategories categories={ categories } />
			</FormBandStack>
		</Box>
	)
}

export default withLayout(CalendarEventCategoriesSettings, "settings")
