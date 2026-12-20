import axios from "axios"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@/components"
import { PasskeyIcon } from "@/components/Icons"
import { Routes } from "@/lib"
import { getWebauthnAssertion } from "@/lib/webauthn"

import { type StepUpState } from "./stepUp"

interface StepUpPasskeyButtonProps {
	onVerified: (state: StepUpState) => void
	onError: (message: string) => void
}

export function StepUpPasskeyButton({ onVerified, onError }: StepUpPasskeyButtonProps) {
	const { t } = useTranslation()
	const [busy, setBusy] = useState(false)

	const verify = async () => {
		setBusy(true)
		try {
			const optionsResponse = await axios.post(Routes.optionsStepUp())
			const credential = await getWebauthnAssertion(optionsResponse.data)
			const response = await axios.post<StepUpState>(Routes.stepUp(), { credential })
			onVerified(response.data)
		} catch{
			onError(t("views.medications.step_up.passkey_failed"))
		} finally {
			setBusy(false)
		}
	}

	return (
		<Button
			variant="light"
			leftSection={ <PasskeyIcon size={ 16 } /> }
			loading={ busy }
			onClick={ verify }
		>
			{ t("views.medications.step_up.use_passkey") }
		</Button>
	)
}
