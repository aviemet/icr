import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Switch } from "@/components/Inputs"
import { Routes } from "@/lib"

interface OnCallEnabledSwitchProps {
	enabled: boolean
}

export function OnCallEnabledSwitch({ enabled }: OnCallEnabledSwitchProps) {
	const { t } = useTranslation()
	const [checked, setChecked] = useState(enabled)

	return (
		<Switch
			checked={ checked }
			label={ t("views.on_call.settings.enabled.label") }
			onChange={ (event) => {
				const nextChecked = event.currentTarget.checked
				setChecked(nextChecked)
				router.patch(
					Routes.settingsOnCall(),
					{ on_call: { on_call_enabled: nextChecked } },
					{ preserveScroll: true, onError: () => setChecked(!nextChecked) },
				)
			} }
		/>
	)
}
