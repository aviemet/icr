import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Switch } from "@/components/Inputs"
import { Routes } from "@/lib"

interface CustomAttendantColorsSwitchProps {
	clientSlug: string
	enabled: boolean
}

export function CustomAttendantColorsSwitch({ clientSlug, enabled }: CustomAttendantColorsSwitchProps) {
	const { t } = useTranslation()
	const [pending, setPending] = useState(false)

	return (
		<Switch
			checked={ enabled }
			disabled={ pending }
			label={ t("views.clients.show.care.custom_colors") }
			onChange={ (event) => {
				router.patch(
					Routes.clientAttendantColors(clientSlug),
					{ custom_attendant_colors: event.currentTarget.checked },
					{
						preserveScroll: true,
						onStart: () => setPending(true),
						onFinish: () => setPending(false),
					},
				)
			} }
		/>
	)
}
