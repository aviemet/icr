import { FloatingIndicator } from "@/components/Button/FloatingIndicator"
import { useCalendarContext } from "@/components/Calendar"
import { VIEW_NAMES } from "@/components/Calendar/views"

export type ViewSwitcherProps = {
	views: readonly VIEW_NAMES[]
	view: VIEW_NAMES
	labels?: Partial<Record<VIEW_NAMES, string>>
}

export function ViewSwitcher({ views, view, labels }: ViewSwitcherProps) {
	const { localizer, handleViewChange } = useCalendarContext()

	if(views.length === 0) return null

	return (
		<FloatingIndicator<VIEW_NAMES>
			value={ view }
			onValueChange={ handleViewChange }
			options={
				views.map(name => ({
					key: name,
					title: labels?.[name] ?? localizer.messages.views[name],
				}))
			}
			buttonProps={ {
				size: "xs",
				py: "xxs",
				mx: "xxs",
			} }
		/>
	)
}
