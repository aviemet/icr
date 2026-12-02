import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Badge, Button, Group, Stack, Text } from "@/components"
import { Routes, formatter } from "@/lib"

type SessionRow = {
	id: string
	ip?: string | null
	device_label?: string | null
	last_seen_at: string
	current?: boolean
}

interface SessionsSettingsProps {
	sessions: SessionRow[]
}

export function SessionsSettings({ sessions }: SessionsSettingsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="md">
			<Group>
				<Button
					variant="light"
					onClick={ () => router.delete(`${Routes.settingsUserSessionsBulk()}?except_current=true`) }
				>
					{ t("views.authentication.sessions.revoke_others") }
				</Button>
				<Button
					color="red"
					variant="light"
					onClick={ () => router.delete(Routes.settingsUserSessionsBulk()) }
				>
					{ t("views.authentication.sessions.revoke_all") }
				</Button>
			</Group>
			{ sessions.length === 0
				? (
					<Text c="dimmed" size="sm">{ t("views.authentication.sessions.empty") }</Text>
				)
				: (
					<Stack gap="sm">
						{ sessions.map(session => (
							<Group key={ session.id } justify="space-between" align="flex-start" wrap="nowrap">
								<Stack gap={ 2 }>
									<Group gap="xs">
										<Text size="sm" fw={ 500 }>{ session.device_label || "-" }</Text>
										{ session.current && (
											<Badge size="xs">{ t("views.authentication.sessions.current") }</Badge>
										) }
									</Group>
									<Text size="sm" c="dimmed">
										{ session.ip || "-" } · { formatter.datetime.dateTimeLong(session.last_seen_at) }
									</Text>
								</Stack>
								{ !session.current && (
									<Button
										size="xs"
										variant="subtle"
										color="red"
										onClick={ () => router.delete(Routes.settingsUserSession(session.id)) }
									>
										{ t("views.authentication.sessions.revoke") }
									</Button>
								) }
							</Group>
						)) }
					</Stack>
				) }
		</Stack>
	)
}
