import { useTranslation } from "react-i18next"

import { Select } from "@/components/Inputs"

interface YesNoSelectProps {
	name: string
	label: string
}

export function YesNoSelect({ name, label }: YesNoSelectProps) {
	const { t } = useTranslation()

	return (
		<Select
			name={ name }
			label={ label }
			clearable
			options={ [
				{ value: "true", label: t("views.clients.show.emergency.yes") },
				{ value: "false", label: t("views.clients.show.emergency.no") },
			] }
		/>
	)
}
