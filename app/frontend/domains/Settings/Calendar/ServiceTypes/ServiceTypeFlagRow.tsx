import { Switch } from "@/components/Inputs"

import { ServiceTypeSettingRow } from "./ServiceTypeSettingRow"

interface ServiceTypeFlagRowProps {
	name: string
	label: string
	description: string
	defaultChecked: boolean
}

export function ServiceTypeFlagRow({ name, label, description, defaultChecked }: ServiceTypeFlagRowProps) {
	return (
		<ServiceTypeSettingRow label={ label } description={ description } htmlFor={ name }>
			<Switch name={ name } defaultChecked={ defaultChecked } style={ { paddingBlock: 0 } } />
		</ServiceTypeSettingRow>
	)
}
