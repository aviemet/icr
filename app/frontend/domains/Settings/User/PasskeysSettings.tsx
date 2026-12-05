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

interface PasskeysSettingsProps {
	credentials: CredentialRow[]
}

async function enrollPasskey() {
	const optionsResponse = await axios.post(Routes.optionsSettingsUserWebauthnIndex(), { usage: "primary" })
	const credential = await createWebauthnCredential(optionsResponse.data)
	router.post(Routes.settingsUserWebauthnIndex(), {
		credential,
		webauthn_credential: { nickname: "Passkey" },
		usage: "primary",
	})
}

export function PasskeysSettings({ credentials }: PasskeysSettingsProps) {
	const { t } = useTranslation()
	const passkeys = credentials.filter(credential => credential.usage === "primary")

	return (
		<Stack gap="md" className={ classes.fill }>
			{ passkeys.length === 0
				? (
					<Text c="dimmed" size="sm">{ t("views.authentication.passkeys.empty") }</Text>
				)
				: (
					<Stack gap="sm">
						{ passkeys.map(credential => (
							<Group key={ credential.id } justify="space-between" wrap="nowrap">
								<Stack gap={ 2 }>
									<Text size="sm" fw={ 500 }>{ credential.nickname }</Text>
									<Text size="sm" c="dimmed">
										{ t("views.authentication.passkeys.credential_hint") }
									</Text>
								</Stack>
								<Button
									size="xs"
									variant="subtle"
									color="red"
									onClick={ () => router.delete(Routes.settingsUserWebauthn(credential.id)) }
								>
									{ t("views.authentication.passkeys.remove") }
								</Button>
							</Group>
						)) }
					</Stack>
				) }
			<Box className={ classes.actions }>
				<Button onClick={ () => void enrollPasskey() }>
					{ t("views.authentication.passkeys.add") }
				</Button>
			</Box>
		</Stack>
	)
}
