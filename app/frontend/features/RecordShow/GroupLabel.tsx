import { Badge, Group, Text } from "@/components"

export interface GroupLabelProps {
	name: string
	badges?: string[]
}

export function GroupLabel({ name, badges = [] }: GroupLabelProps) {
	return (
		<Group gap="xs">
			<Text size="sm" fw={ 600 }>{ name }</Text>
			{ badges.map(badge => (
				<Badge key={ badge } size="xs" variant="light">{ badge }</Badge>
			)) }
		</Group>
	)
}
