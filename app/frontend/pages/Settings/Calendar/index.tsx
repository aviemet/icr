import { Box } from "@/components"
import { CoverageCategories } from "@/domains/Settings/Calendar/CoverageCategories"
import { CalendarForm } from "@/domains/Settings/Calendar/Form"
import { withLayout } from "@/lib"

interface CalendarSettingsProps {
	settings: Schema.Setting
	coverage_categories: Schema.Category[]
}

const CalendarSettings = ({ settings, coverage_categories }: CalendarSettingsProps) => {
	return (
		<Box>
			<CalendarForm settings={ settings } />
			<CoverageCategories categories={ coverage_categories } />
		</Box>
	)
}

export default withLayout(CalendarSettings, "settings")
