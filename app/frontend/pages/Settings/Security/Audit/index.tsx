import { useTranslation } from "react-i18next"

import { Box } from "@/components"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { EventsSettings } from "@/domains/Settings/User/EventsSettings"
import { FormBand, FormBandStack } from "@/features"
import { withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

type AuditProps = {
	authentication_events: Array<{
		id: string
		event: string
		ip?: string | null
		created_at: string
		user_email?: string
	}>
	sensitive_access_events: Array<{
		id: string
		action: string
		record_type: string
		record_id: string
		ip?: string | null
		created_at: string
		user_email?: string
	}>
}

const SecurityAuditSettings = () => {
	const { t } = useTranslation()
	const {
		authentication_events = [],
		sensitive_access_events = [],
	} = usePageProps() as Partial<AuditProps>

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
					<EventsSettings
						events={ authentication_events.map(event => ({
							...event,
							user_email: event.user_email || "-",
						})) }
					/>
				</FormBand>
				<FormBand
					title={ t("views.authentication.security_settings.access_title") }
					description={ t("views.authentication.security_settings.access_description") }
				>
					<EventsSettings
						emptyLabel={ t("views.authentication.security_settings.access_empty") }
						events={ sensitive_access_events.map(event => ({
							id: event.id,
							event: event.action,
							ip: event.ip,
							created_at: event.created_at,
							user_email: event.user_email || "-",
							detail: `${event.record_type} ${event.record_id}`,
						})) }
					/>
				</FormBand>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(SecurityAuditSettings, "settings")
