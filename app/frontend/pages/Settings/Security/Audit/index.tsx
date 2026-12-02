import { useTranslation } from "react-i18next"

import { Box, Stack, Text } from "@/components"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBand, FormBandStack } from "@/features"
import { formatter, withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

type AuditProps = {
	authentication_events: Array<{
		id: string
		event: string
		ip?: string | null
		created_at: string
		user_email?: string
	}>
}

const SecurityAuditSettings = () => {
	const { t } = useTranslation()
	const { authentication_events = [] } = usePageProps() as Partial<AuditProps>

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.authentication.security_settings.audit_title") }
				description={ t("views.authentication.security_settings.audit_description") }
			/>
			<FormBandStack>
				<FormBand
					title={ t("views.authentication.security_settings.audit_title") }
					description={ t("views.authentication.security_settings.audit_description") }
				>
					<Stack gap="sm">
						{ authentication_events.map(event => (
							<Stack key={ event.id } gap={ 2 }>
								<Text size="sm" fw={ 500 }>
									{ event.user_email || "-" }: { event.event }
								</Text>
								<Text size="sm" c="dimmed">
									{ event.ip || "-" } · { formatter.datetime.dateTimeLong(event.created_at) }
								</Text>
							</Stack>
						)) }
					</Stack>
				</FormBand>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(SecurityAuditSettings, "settings")
