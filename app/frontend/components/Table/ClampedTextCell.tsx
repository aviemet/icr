import { Presence, Text } from "@/components"

interface ClampedTextCellProps {
	value?: string | null
}

export function ClampedTextCell({ value }: ClampedTextCellProps) {
	if(!value) return <Presence>{ null }</Presence>

	return <Text size="sm" lineClamp={ 2 }>{ value }</Text>
}
