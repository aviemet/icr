import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Alert, Group, Stack, Text } from "@/components"
import { PasswordInput } from "@/components/Inputs"
import { useAgencyTime } from "@/lib/hooks"

import { isStepUpFresh, type StepUpState } from "./stepUp"
import { StepUpPasskeyButton } from "./StepUpPasskeyButton"

interface StepUpFieldProps {
	stepUp: StepUpState
}

export function StepUpField({ stepUp }: StepUpFieldProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const [state, setState] = useState(stepUp)
	const [passkeyError, setPasskeyError] = useState<string | null>(null)

	if(isStepUpFresh(state)) {
		return (
			<Text size="sm" c="dimmed">
				{ t("views.medications.step_up.verified_until", { time: agencyTime.time(state.expires_at) }) }
			</Text>
		)
	}

	return (
		<Stack gap="xs">
			<Text size="sm" fw={ 600 }>{ t("views.medications.step_up.title") }</Text>
			<Text size="sm" c="dimmed">{ t("views.medications.step_up.description") }</Text>
			<Group align="flex-end" gap="sm" wrap="wrap">
				<PasswordInput
					name="step_up_password"
					label={ t("views.medications.step_up.password") }
					autoComplete="current-password"
					style={ { flex: 1, minWidth: 200 } }
				/>
				<StepUpPasskeyButton onVerified={ setState } onError={ setPasskeyError } />
			</Group>
			{ passkeyError && <Alert color="red" variant="light">{ passkeyError }</Alert> }
		</Stack>
	)
}
