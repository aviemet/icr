import { router } from "@inertiajs/react"
import { useDisclosure } from "@mantine/hooks"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Grid, Stack } from "@/components"
import { NumberInput, Switch } from "@/components/Inputs"
import { EnableTwoFactorBlockedModal } from "@/domains/Settings/Security/EnableTwoFactorBlockedModal"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBand, FormBandStack } from "@/features"
import { Routes, withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

type AuthenticationProps = {
	security: {
		two_factor_required: boolean
		two_factor_grace_days: number
		current_user_two_factor_enrolled: boolean
	}
	can_update: boolean
}

const SecurityAuthenticationSettings = () => {
	const { t } = useTranslation()
	const {
		security = { two_factor_required: false, two_factor_grace_days: 7, current_user_two_factor_enrolled: true },
		can_update: canUpdate = false,
	} = usePageProps() as Partial<AuthenticationProps>
	const [blockedOpened, { open: openBlocked, close: closeBlocked }] = useDisclosure(false)
	const [graceDays, setGraceDays] = useState<number | string>(security.two_factor_grace_days)

	const saveGraceDays = () => {
		const days = Number(graceDays)
		if(!Number.isInteger(days) || days < 1 || days === security.two_factor_grace_days) return

		router.patch(Routes.settingsSecurityAuthentication(), { settings: { two_factor_grace_days: days } })
	}

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.authentication.security_settings.authentication_title") }
				description={ t("views.authentication.security_settings.authentication_description") }
			/>
			<FormBandStack>
				<FormBand
					title={ t("views.authentication.security_settings.authentication_title") }
					description={ t("views.authentication.security_settings.authentication_description") }
				>
					<Stack gap="md">
						<Switch
							label={ t("views.authentication.security_settings.two_factor_required") }
							checked={ security.two_factor_required }
							disabled={ !canUpdate }
							onChange={ event => {
								const enabling = event.currentTarget.checked
								if(enabling && !security.current_user_two_factor_enrolled) {
									openBlocked()
									return
								}

								router.patch(Routes.settingsSecurityAuthentication(), {
									settings: { two_factor_required: enabling },
								})
							} }
						/>
						<Grid>
							<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
								<NumberInput
									label={ t("views.authentication.security_settings.two_factor_grace_days") }
									description={ t("views.authentication.security_settings.two_factor_grace_description") }
									value={ graceDays }
									min={ 1 }
									max={ 90 }
									allowDecimal={ false }
									disabled={ !canUpdate }
									onChange={ setGraceDays }
									onBlur={ saveGraceDays }
								/>
							</Grid.Col>
						</Grid>
					</Stack>
				</FormBand>
			</FormBandStack>
			<EnableTwoFactorBlockedModal opened={ blockedOpened } onClose={ closeBlocked } />
		</Box>
	)
}

export default withLayout(SecurityAuthenticationSettings, "settings")
