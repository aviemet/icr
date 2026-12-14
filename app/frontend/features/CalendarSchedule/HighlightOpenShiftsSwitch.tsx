import { useTranslation } from "react-i18next"

import { Switch } from "@/components/Inputs"

interface HighlightOpenShiftsSwitchProps {
	showOpenShifts: boolean
	checked: boolean
	onChange: (checked: boolean) => void
}

export function HighlightOpenShiftsSwitch({
	showOpenShifts,
	checked,
	onChange,
}: HighlightOpenShiftsSwitchProps) {
	const { t } = useTranslation()

	if(!showOpenShifts) return null

	return (
		<Switch
			label={ t("views.clients.schedule.highlight_open_shifts") }
			checked={ checked }
			onChange={ event => onChange(event.currentTarget.checked) }
			style={ { paddingBlock: 0 } }
		/>
	)
}
