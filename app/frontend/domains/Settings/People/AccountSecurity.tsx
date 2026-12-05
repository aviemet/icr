import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import { PasswordInput, Switch } from "@/components/Inputs"
import { Routes, formatter } from "@/lib"
import { type TwoFactorEnforcement } from "@/types"

function enforcementKey(enforcement: TwoFactorEnforcement) {
	if(!enforcement.deadline) return "grace_not_started"
	return enforcement.locked_out ? "grace_expired" : "grace_running"
}

type AccountSecurityProps = {
	personSlug: string
	account: {
		email: string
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
}

export function AccountSecurity({ personSlug, account }: AccountSecurityProps) {
	const { t } = useTranslation()
	const [password, setPassword] = useState("")
	const [passwordConfirmation, setPasswordConfirmation] = useState("")

	return (
		<Stack gap="lg">
			<Text size="sm">{ account.email }</Text>
			<Group align="flex-end">
				<PasswordInput
					label={ t("views.authentication.password.new") }
					value={ password }
					onChange={ event => setPassword(event.currentTarget.value) }
				/>
				<PasswordInput
					label={ t("views.authentication.password.confirm") }
					value={ passwordConfirmation }
					onChange={ event => setPasswordConfirmation(event.currentTarget.value) }
				/>
				<Button
					onClick={ () => router.patch(Routes.settingsPeopleSecurityPassword(personSlug), {
						user: {
							password,
							password_confirmation: passwordConfirmation,
						},
					}) }
				>
					{ t("views.authentication.people_security.set_password") }
				</Button>
			</Group>
			<Switch
				label={ t("views.authentication.people_security.force_reset") }
				checked={ account.force_password_reset }
				onChange={ event => router.patch(Routes.settingsPeopleSecurityForcePasswordReset(personSlug), {
					user: { force_password_reset: event.currentTarget.checked },
				}) }
			/>
			{ account.two_factor_enforcement && (
				<Group justify="space-between" wrap="nowrap">
					<Text size="sm" c={ account.two_factor_enforcement.locked_out ? "red" : undefined }>
						{ t(`views.authentication.people_security.${enforcementKey(account.two_factor_enforcement)}`, {
							deadline: account.two_factor_enforcement.deadline
								? formatter.datetime.dateTimeLong(account.two_factor_enforcement.deadline)
								: "",
						}) }
					</Text>
					<Button
						variant="light"
						onClick={ () => router.patch(Routes.settingsPeopleSecurityTwoFactorGrace(personSlug)) }
					>
						{ t("views.authentication.people_security.restart_grace") }
					</Button>
				</Group>
			) }
			<Group>
				<Button
					variant="light"
					color="red"
					onClick={ () => router.delete(Routes.settingsPeopleSecuritySessions(personSlug)) }
				>
					{ t("views.authentication.people_security.revoke_all_sessions") }
				</Button>
				<Button
					variant="light"
					color="red"
					onClick={ () => router.delete(Routes.settingsPeopleSecurityTwoFactor(personSlug)) }
				>
					{ t("views.authentication.people_security.clear_2fa") }
				</Button>
			</Group>
			<Stack gap="sm">
				{ account.sessions.map(session => (
					<Group key={ session.id } justify="space-between" wrap="nowrap">
						<Stack gap={ 2 }>
							<Text size="sm" fw={ 500 }>{ session.device_label || "-" }</Text>
							<Text size="sm" c="dimmed">
								{ session.ip || "-" } · { formatter.datetime.dateTimeLong(session.last_seen_at) }
							</Text>
						</Stack>
						<Button
							size="xs"
							variant="subtle"
							color="red"
							onClick={ () => router.delete(Routes.settingsPeopleSecuritySession(personSlug, session.id)) }
						>
							{ t("views.authentication.sessions.revoke") }
						</Button>
					</Group>
				)) }
			</Stack>
			<Stack gap="sm">
				{ account.authentication_events.map(event => (
					<Stack key={ event.id } gap={ 2 }>
						<Text size="sm" fw={ 500 }>{ event.event }</Text>
						<Text size="sm" c="dimmed">
							{ event.ip || "-" } · { formatter.datetime.dateTimeLong(event.created_at) }
						</Text>
					</Stack>
				)) }
			</Stack>
		</Stack>
	)
}
