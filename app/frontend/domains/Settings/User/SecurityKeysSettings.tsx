import { router } from "@inertiajs/react"
import axios from "axios"
import { useTranslation } from "react-i18next"

import { Routes } from "@/lib"
import { createWebauthnCredential } from "@/lib/webauthn"

import { WebauthnCredentialsPanel } from "./WebauthnCredentialsPanel"

interface SecurityKeysSettingsProps {
	credentials: Array<Pick<Schema.WebauthnCredential, "id" | "nickname" | "usage">>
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
		<WebauthnCredentialsPanel
			credentials={ securityKeys }
			emptyLabel={ t("views.authentication.security_keys.empty") }
			hint={ t("views.authentication.security_keys.credential_hint") }
			removeLabel={ t("views.authentication.security_keys.remove") }
			addLabel={ t("views.authentication.security_keys.add") }
			addVariant="light"
			onAdd={ () => void enrollSecurityKey() }
			onRemove={ credentialId => router.delete(Routes.settingsUserWebauthn(credentialId)) }
		/>
	)
}
