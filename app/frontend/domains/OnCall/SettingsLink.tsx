import { useTranslation } from "react-i18next"

import { Anchor } from "@/components"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

export function SettingsLink() {
	const { t } = useTranslation()
	const { can } = usePermissions()

	if(!can("settings", "index")) return null

	return (
		<Anchor href={ Routes.settingsOnCall() } size="xs">
			{ t("views.on_call.schedule.manage_settings") }
		</Anchor>
	)
}
