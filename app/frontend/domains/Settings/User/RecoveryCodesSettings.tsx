import axios from "axios"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Code, Stack, Text } from "@/components"
import { Routes } from "@/lib"

interface RecoveryCodesSettingsProps {
	remaining: number
	initialCodes?: string[]
}

export function RecoveryCodesSettings({ remaining, initialCodes = [] }: RecoveryCodesSettingsProps) {
	const { t } = useTranslation()
	const [codes, setCodes] = useState<string[]>(initialCodes)

	const regenerate = async () => {
		const response = await axios.post(Routes.settingsUserRecoveryCodes())
		setCodes(response.data.recovery_codes || [])
	}

	return (
		<Stack gap="sm">
			<Text size="sm">
				{ t("views.authentication.recovery.remaining", { count: remaining }) }
			</Text>
			<Button variant="light" onClick={ () => void regenerate() }>
				{ t("views.authentication.recovery.regenerate") }
			</Button>
			{ codes.length > 0 && (
				<Stack gap="xs">
					{ codes.map(code => (
						<Code key={ code }>{ code }</Code>
					)) }
				</Stack>
			) }
		</Stack>
	)
}
