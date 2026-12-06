import { usePageProps } from "@/lib/hooks"

export const useEventBorderColors = () => {
	const { settings } = usePageProps()

	return {
		openShift: settings.open_shift_border_color,
		nonShift: settings.non_shift_event_border_color,
	}
}
