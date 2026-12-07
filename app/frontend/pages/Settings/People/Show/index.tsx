import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Box, Button, Group, Link, Text } from "@/components"
import { EditButton } from "@/components/Button"
import { AccountSecurity } from "@/domains/Settings/People/AccountSecurity"
import { GrantAdministrator } from "@/domains/Settings/People/GrantAdministrator"
import { InviteToLogin } from "@/domains/Settings/People/InviteToLogin"
import { SettingsPageHeader } from "@/domains/Settings/SettingsPageHeader"
import { FormBand, FormBandStack } from "@/features"
import { Routes, withLayout } from "@/lib"
import { type TwoFactorEnforcement } from "@/types"


interface ShowPersonProps {
	person: Schema.PeopleShow
	account_security?: {
		email: string
		invitation_pending: boolean
		force_password_reset: boolean
		totp_enrolled: boolean
		two_factor_enforcement: TwoFactorEnforcement | null
		sessions: Array<{
			id: string
			device_label?: string | null
			ip?: string | null
			last_seen_at: string
		}>
		authentication_events: Array<{
			id: string
			event: string
			ip?: string | null
			created_at: string
		}>
	}
	login_invite?: {
		prefill_email?: string | null
	}
	can_grant_administrator: boolean
}

const ShowPerson = ({ person, account_security, login_invite, can_grant_administrator }: ShowPersonProps) => {
	const { t } = useTranslation()
	const title = person?.name || t("views.settings.people.person")

	return (
		<Box>
			<SettingsPageHeader
				title={ title }
				description={ t("views.settings.people.show_description") }
				actions={ (
					<Group gap="xs">
						<EditButton href={ Routes.editSettingsPerson(person.slug) } label={ title } />
						<Link
							href={ Routes.settingsPeople() }
							as="button"
							buttonProps={ { variant: "light", size: "sm" } }
						>
							{ t("views.settings.people.back") }
						</Link>
					</Group>
				) }
			/>
			<FormBandStack>
				<FormBand
					title={ t("views.settings.people.details_title") }
					description={ t("views.settings.people.details_description") }
				>
					<Text size="sm">
						{ t("views.settings.people.role") }: { person.agency_role || "-" }
					</Text>
				</FormBand>
				{ login_invite && (
					<FormBand
						title={ t("views.settings.people.invite_to_login") }
						description={ t("views.settings.people.invite_to_login_description") }
					>
						<InviteToLogin
							personSlug={ person.slug }
							prefillEmail={ login_invite.prefill_email }
						/>
					</FormBand>
				) }
				{ can_grant_administrator && (
					<FormBand
						title={ t("views.settings.people.administrator_access") }
						description={ t("views.settings.people.administrator_access_description") }
					>
						<GrantAdministrator personSlug={ person.slug } />
					</FormBand>
				) }
				{ account_security && (
					<FormBand
						title={ t("views.authentication.people_security.title") }
						description={ t("views.authentication.people_security.description") }
					>
						{ account_security.invitation_pending && (
							<Group justify="flex-end" mb="md">
								<Button
									variant="light"
									onClick={ () => router.post(Routes.resendInviteSettingsPerson(person.slug)) }
								>
									{ t("views.settings.people.resend_invite") }
								</Button>
							</Group>
						) }
						<AccountSecurity personSlug={ person.slug } account={ account_security } />
					</FormBand>
				) }
			</FormBandStack>
		</Box>
	)
}

export default withLayout(ShowPerson, "settings")
