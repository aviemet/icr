import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { Switch } from "@/components/Inputs"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBand, FormBandStack } from "@/features"
import { Routes, withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

type AuthenticationProps = {
	security: { two_factor_required: boolean }
}

const SecurityAuthenticationSettings = () => {
	const { t } = useTranslation()
	const { security = { two_factor_required: false } } = usePageProps() as Partial<AuthenticationProps>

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
					<Switch
						label={ t("views.authentication.security_settings.two_factor_required") }
						checked={ security.two_factor_required }
						onChange={ event => {
							router.patch(Routes.settingsSecurityAuthentication(), {
								two_factor_required: event.currentTarget.checked,
							})
						} }
					/>
				</FormBand>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(SecurityAuthenticationSettings, "settings")
