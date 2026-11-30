import { Group, Text } from "@mantine/core"

import { Select, type SelectInputProps } from "./Select"

export type RegionalCenterSelectOption = {
	id: string
	name: string
	street?: string | null
	city?: string | null
}

export interface RegionalCenterSelectProps extends Omit<SelectInputProps, "options" | "renderOption"> {
	centers: RegionalCenterSelectOption[]
}

function addressLine(street?: string | null, city?: string | null) {
	return [street, city].filter((part): part is string => typeof part === "string" && part.length > 0).join(", ")
}

export function RegionalCenterSelect({
	centers,
	searchable = true,
	clearable = true,
	...props
}: RegionalCenterSelectProps) {
	const options = centers.map(center => ({
		value: center.id,
		label: center.name,
	}))
	const centersById = new Map(centers.map(center => [center.id, center]))

	return (
		<Select
			{ ...props }
			options={ options }
			searchable={ searchable }
			clearable={ clearable }
			renderOption={ ({ option }) => {
				const center = centersById.get(option.value)
				const address = addressLine(center?.street, center?.city)

				return (
					<Group gap="xs" wrap="nowrap">
						<span>{ option.label }</span>
						{ address.length > 0 && (
							<Text size="sm" c="dimmed">{ address }</Text>
						) }
					</Group>
				)
			} }
		/>
	)
}
