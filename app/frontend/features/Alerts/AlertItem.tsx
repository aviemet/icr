import { Group, Link, Text, ThemeIcon } from "@/components"
import { NotificationIcon } from "@/components/Icons"
import { type AppAlert } from "@/types"

const severityColor: Record<AppAlert["severity"], string> = {
	critical: "red",
	warning: "yellow",
	info: "blue",
}

interface AlertItemProps {
	alert: AppAlert
}

export function AlertItem({ alert }: AlertItemProps) {
	const body = <Text size="sm">{ alert.message }</Text>

	return (
		<Group gap="sm" wrap="nowrap" align="flex-start">
			<ThemeIcon color={ severityColor[alert.severity] } variant="light" size="md">
				<NotificationIcon size={ 16 } />
			</ThemeIcon>
			{ alert.href
				? <Link href={ alert.href } underline="hover">{ body }</Link>
				: body }
		</Group>
	)
}
