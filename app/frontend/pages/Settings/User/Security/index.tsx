import { useTranslation } from "react-i18next"

import { Box, Grid } from "@/components"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import * as factorBandClasses from "@/domains/Settings/User/FactorBands.css"
import { PasskeysSettings } from "@/domains/Settings/User/PasskeysSettings"
import { PasswordSettings } from "@/domains/Settings/User/PasswordSettings"
import { RecoveryCodesSettings } from "@/domains/Settings/User/RecoveryCodesSettings"
import { SecurityKeysSettings } from "@/domains/Settings/User/SecurityKeysSettings"
import { SmsSettings } from "@/domains/Settings/User/SmsSettings"
import { TotpSettings } from "@/domains/Settings/User/TotpSettings"
import { TwoFactorEnforcementBanner } from "@/domains/Settings/User/TwoFactorEnforcementBanner"
import { FormBand, FormBandStack } from "@/features"
import { withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"
import { type TwoFactorEnforcement } from "@/types"

type UserSecurityProps = {
	webauthn_credentials: Array<{
		id: string
		nickname: string
		usage: string
		authenticator_type: string
	}>
	totp_enrolled: boolean
	recovery_codes_remaining: number
	recovery_codes?: string[]
	two_factor_enforcement?: TwoFactorEnforcement | null
}

const UserSecuritySettings = () => {
	const { t } = useTranslation()
	const {
		webauthn_credentials = [],
		totp_enrolled = false,
		recovery_codes_remaining = 0,
		recovery_codes = [],
		two_factor_enforcement: twoFactorEnforcement = null,
	} = usePageProps() as Partial<UserSecurityProps>

	const securityKeysEnrolled = webauthn_credentials.some(credential => credential.usage === "second_factor")
	const showRecoveryCodes = totp_enrolled || securityKeysEnrolled

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.user.security_title") }
				description={ t("views.settings.user.security_description") }
			/>

			{ twoFactorEnforcement && (
				<Box mb="md">
					<TwoFactorEnforcementBanner enforcement={ twoFactorEnforcement } />
				</Box>
			) }

			<FormBandStack>
				<Grid gap="md">
					<Grid.Col span={ { base: 12, sm: 6 } } className={ factorBandClasses.panelCol }>
						<FormBand
							className={ factorBandClasses.panel }
							title={ t("views.authentication.password.title") }
							description={ t("views.authentication.password.description") }
						>
							<PasswordSettings />
						</FormBand>
					</Grid.Col>
					<Grid.Col span={ { base: 12, sm: 6 } } className={ factorBandClasses.panelCol }>
						<FormBand
							className={ factorBandClasses.panel }
							title={ t("views.authentication.passkeys.title") }
							description={ t("views.authentication.passkeys.description") }
						>
							<PasskeysSettings credentials={ webauthn_credentials } />
						</FormBand>
					</Grid.Col>
				</Grid>

				<Grid gap="md">
					<Grid.Col span={ { base: 12, sm: 6 } } className={ factorBandClasses.panelCol }>
						<FormBand
							className={ factorBandClasses.panel }
							title={ t("views.authentication.totp.title") }
							description={ t("views.authentication.totp.description") }
						>
							<TotpSettings enrolled={ totp_enrolled } />
						</FormBand>
					</Grid.Col>
					<Grid.Col span={ { base: 12, sm: 6 } } className={ factorBandClasses.panelCol }>
						<FormBand
							className={ factorBandClasses.panel }
							title={ t("views.authentication.security_keys.title") }
							description={ t("views.authentication.security_keys.description") }
						>
							<SecurityKeysSettings credentials={ webauthn_credentials } />
						</FormBand>
					</Grid.Col>
				</Grid>

				<Grid gap="md">
					<Grid.Col span={ { base: 12, sm: 6 } } className={ factorBandClasses.panelCol }>
						<FormBand
							className={ factorBandClasses.panel }
							title={ t("views.authentication.sms.title") }
							description={ t("views.authentication.sms.description") }
						>
							<SmsSettings />
						</FormBand>
					</Grid.Col>
				</Grid>

				{ showRecoveryCodes && (
					<FormBand
						title={ t("views.authentication.recovery.title") }
						description={ t("views.authentication.recovery.description") }
					>
						<RecoveryCodesSettings
							remaining={ recovery_codes_remaining }
							initialCodes={ recovery_codes }
						/>
					</FormBand>
				) }
			</FormBandStack>
		</Box>
	)
}

export default withLayout(UserSecuritySettings, "settings")
