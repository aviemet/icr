import { Text } from "@mantine/core"

import { formatter } from "@/lib"

interface BackgroundPopoverContentProps {
	date: Date
	time?: Date
	resourceId?: string | number
}

export function BackgroundPopoverContent({ date }: BackgroundPopoverContentProps) {
	return (
		<Text size="sm">
			Selected: { formatter.datetime.dateShort(date) }
		</Text>
	)
}
