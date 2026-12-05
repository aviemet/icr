import { Group } from "@/components"
import { ViewSwitcher } from "@/components/Calendar/components/Toolbar"
import { VIEW_NAMES, VIEWS } from "@/components/Calendar/views"

const PATTERN_VIEWS = [VIEWS.week, VIEWS.weekStrip] as const

type PatternToolbarProps = {
	view: VIEW_NAMES
}

export function PatternToolbar({ view }: PatternToolbarProps) {
	return (
		<Group my="md" justify="flex-end">
			<ViewSwitcher
				views={ PATTERN_VIEWS }
				view={ view }
				labels={ {
					[VIEWS.week]: "Week",
					[VIEWS.weekStrip]: "Month",
				} }
			/>
		</Group>
	)
}
