import { router } from "@inertiajs/react"
import axios from "axios"
import { useTranslation } from "react-i18next"

import { Box, Button, Group, Stack, Text } from "@/components"
import { Routes } from "@/lib"
import { createWebauthnCredential } from "@/lib/webauthn"

import * as classes from "./FactorBands.css"

type CredentialRow = {
	id: string
	nickname: string
	usage: string
	authenticator_type: string
}

interface SecurityKeysSettingsProps {
	credentials: CredentialRow[]
}

async function enrollSecurityKey() {
	const optionsResponse = await axios.post(Routes.optionsSettingsUserWebauthnIndex(), {
		usage: "second_factor",
	})
	const credential = await createWebauthnCredential(optionsResponse.data)
	router.post(Routes.settingsUserWebauthnIndex(), {
		credential,
		webauthn_credential: { nickname: "Security key" },
		usage: "second_factor",
	})
}

export function SecurityKeysSettings({ credentials }: SecurityKeysSettingsProps) {
	const { t } = useTranslation()
	const securityKeys = credentials.filter(credential => credential.usage === "second_factor")

	return (
		<Stack gap="md" className={ classes.fill }>
			{ securityKeys.length === 0
				? (
					<Text c="dimmed" size="sm">{ t("views.authentication.security_keys.empty") }</Text>
				)
				: (
					<Stack gap="sm">
						{ securityKeys.map(credential => (
							<Group key={ credential.id } justify="space-between" wrap="nowrap">
								<Stack gap={ 2 }>
									<Text size="sm" fw={ 500 }>{ credential.nickname }</Text>
									<Text size="sm" c="dimmed">
										{ t("views.authentication.security_keys.credential_hint") }
									</Text>
								</Stack>
								<Button
									size="xs"
									variant="subtle"
									color="red"
									onClick={ () => router.delete(Routes.settingsUserWebauthn(credential.id)) }
								>
									{ t("views.authentication.security_keys.remove") }
								</Button>
							</Group>
						)) }
					</Stack>
				) }
			<Box className={ classes.actions }>
				<Button variant="light" onClick={ () => void enrollSecurityKey() }>
					{ t("views.authentication.security_keys.add") }
				</Button>
			</Box>
		</Stack>
	)
}
