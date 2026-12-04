import { type MantineColor } from "@mantine/core"

import { Badge, type BadgeProps } from "@/components"

export interface StatusBadgeProps<Status extends string> extends Omit<BadgeProps, "color" | "children"> {
	status: Status
	colors: Partial<Record<Status, MantineColor>>
	label: React.ReactNode
}

export function StatusBadge<Status extends string>({
	status,
	colors,
	label,
	variant = "light",
	size = "sm",
	...props
}: StatusBadgeProps<Status>) {
	return (
		<Badge color={ colors[status] ?? "gray" } variant={ variant } size={ size } { ...props }>
			{ label }
		</Badge>
	)
}
