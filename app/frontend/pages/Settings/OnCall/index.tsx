import { OnCallSettings } from "@/domains/Settings/OnCall/OnCallSettings"
import { type OnCallSettingsPanel } from "@/domains/Settings/OnCall/settingsPanel"
import { withLayout } from "@/lib"

interface OnCallSettingsPageProps {
	settings: Schema.Setting
	on_call: OnCallSettingsPanel
}

const OnCallSettingsPage = ({ settings, on_call }: OnCallSettingsPageProps) => {
	return <OnCallSettings settings={ settings } panel={ on_call } />
}

export default withLayout(OnCallSettingsPage, "settings")
