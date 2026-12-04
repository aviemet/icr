import { Modal } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Button, Group, Link, Stack, Text } from "@/components"
import { Routes } from "@/lib"

interface EnableTwoFactorBlockedModalProps {
	opened: boolean
	onClose: () => void
}

export function EnableTwoFactorBlockedModal({ opened, onClose }: EnableTwoFactorBlockedModalProps) {
	const { t } = useTranslation()

	return (
		<Modal
			opened={ opened }
			onClose={ onClose }
			title={ t("views.authentication.security_settings.enable_blocked_title") }
		>
			<Stack gap="md">
				<Text size="sm">{ t("views.authentication.security_settings.enable_blocked_body") }</Text>
				<Group justify="flex-end">
					<Button variant="default" onClick={ onClose }>{ t("views.common.actions.cancel") }</Button>
					<Link href={ Routes.settingsUserSecurity() } as="button">
						{ t("views.authentication.security_settings.enable_blocked_link") }
					</Link>
				</Group>
			</Stack>
		</Modal>
	)
}
