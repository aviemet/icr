import { Badge, Group, Text } from "@/components"

interface MatchingTagBadgesProps {
	tags: Schema.MatchingTagsOptions[]
	emptyLabel: string
}

export function MatchingTagBadges({ tags, emptyLabel }: MatchingTagBadgesProps) {
	if(tags.length === 0) {
		return <Text size="sm" c="dimmed">{ emptyLabel }</Text>
	}

	return (
		<Group gap="xs">
			{ tags.map(tag => (
				<Badge key={ tag.id } variant="light" color={ tag.active ? "brand" : "gray" }>
					{ tag.name }
				</Badge>
			)) }
		</Group>
	)
}
