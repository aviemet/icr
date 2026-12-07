import { useTranslation } from "react-i18next"

import { Switch } from "@/components/Inputs"

interface OpenShiftsSwitchProps {
	checked: boolean
	onChange: (checked: boolean) => void
	onLabelHoverChange: (hovered: boolean) => void
}

export function OpenShiftsSwitch({ checked, onChange, onLabelHoverChange }: OpenShiftsSwitchProps) {
	const { t } = useTranslation()

	return (
		<Switch
			label={ t("views.clients.schedule.show_open_shifts") }
			checked={ checked }
			onChange={ event => onChange(event.currentTarget.checked) }
			attributes={ {
				label: {
					onMouseEnter: () => onLabelHoverChange(true),
					onMouseLeave: () => onLabelHoverChange(false),
				},
			} }
			styles={ { label: { position: "relative", zIndex: 1, cursor: "help" } } }
			style={ { paddingBlock: 0 } }
		/>
	)
}
