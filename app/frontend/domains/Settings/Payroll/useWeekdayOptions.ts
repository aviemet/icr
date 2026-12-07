import { useMemo } from "react"
import { useTranslation } from "react-i18next"

const WEEKDAYS = [
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday",
	"sunday",
] as const

export function useWeekdayOptions() {
	const { t } = useTranslation()

	return useMemo(() => WEEKDAYS.map(day => ({
		value: day,
		label: t(`views.settings.weekdays.${day}`),
	})), [t])
}
