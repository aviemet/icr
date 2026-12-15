import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import { Routes } from "@/lib"

import { SessionRow, type SessionRowRecord } from "./SessionRow"

interface SessionsSettingsProps {
	sessions: SessionRowRecord[]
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
							<SessionRow
								key={ session.id }
								session={ session }
								currentLabel={ t("views.authentication.sessions.current") }
								revokeLabel={ t("views.authentication.sessions.revoke") }
								onRevoke={ sessionId => router.delete(Routes.settingsUserSession(sessionId)) }
							/>
						)) }
					</Stack>
				) }
		</Stack>
	)
}
