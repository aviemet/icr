import { Badge, Button, Group, Stack, Text } from "@/components"
import { formatter } from "@/lib"

export interface SessionRowRecord {
	id: string
	ip?: string | null
	device_label?: string | null
	last_seen_at: string
	current?: boolean
}

interface SessionRowProps {
	session: SessionRowRecord
	currentLabel?: string
	revokeLabel: string
	onRevoke?: (sessionId: string) => void
}

export function SessionRow({ session, currentLabel, revokeLabel, onRevoke }: SessionRowProps) {
	return (
		<Group justify="space-between" align="flex-start" wrap="nowrap">
			<Stack gap={ 2 }>
				<Group gap="xs">
					<Text size="sm" fw={ 500 }>{ session.device_label || "-" }</Text>
					{ session.current && currentLabel && (
						<Badge size="xs">{ currentLabel }</Badge>
					) }
				</Group>
				<Text size="sm" c="dimmed">
					{ session.ip || "-" } · { formatter.datetime.dateTimeLong(session.last_seen_at) }
				</Text>
			</Stack>
			{ !session.current && onRevoke && (
				<Button
					size="xs"
					variant="subtle"
					color="red"
					onClick={ () => onRevoke(session.id) }
				>
					{ revokeLabel }
				</Button>
			) }
		</Group>
	)
}
