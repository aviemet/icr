import { router } from "@inertiajs/react"
import axios from "axios"
import { useTranslation } from "react-i18next"

import { Routes } from "@/lib"
import { createWebauthnCredential } from "@/lib/webauthn"

import { WebauthnCredentialsPanel } from "./WebauthnCredentialsPanel"

interface PasskeysSettingsProps {
	credentials: Array<Pick<Schema.WebauthnCredential, "id" | "nickname" | "usage">>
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
		<WebauthnCredentialsPanel
			credentials={ passkeys }
			emptyLabel={ t("views.authentication.passkeys.empty") }
			hint={ t("views.authentication.passkeys.credential_hint") }
			removeLabel={ t("views.authentication.passkeys.remove") }
			addLabel={ t("views.authentication.passkeys.add") }
			onAdd={ () => void enrollPasskey() }
			onRemove={ credentialId => router.delete(Routes.settingsUserWebauthn(credentialId)) }
		/>
	)
}
