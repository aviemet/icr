import { useTranslation } from "react-i18next"

import { Group, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Select, TextInput } from "@/components/Inputs"
import { Routes } from "@/lib"

type InviteToLoginProps = {
	personSlug: string
	prefillEmail?: string | null
	needsAccountType: boolean
	accountTypes: string[]
}

export function InviteToLogin({
	personSlug,
	prefillEmail,
	needsAccountType,
	accountTypes,
}: InviteToLoginProps) {
	const { t } = useTranslation()

	const accountTypeOptions = accountTypes.map(accountType => ({
		value: accountType,
		label: t(`views.settings.people.account_types.${accountType}`),
	}))

	return (
		<Form
			action={ Routes.inviteSettingsPerson(personSlug) }
			method="post"
			initialData={ {
				invite: {
					email: prefillEmail || "",
					account_type: needsAccountType ? "employee" : "",
				},
			} }
		>
			<Stack gap="md">
				<TextInput
					name="invite.email"
					label={ t("views.settings.people.invite_email") }
					type="email"
					required
				/>
				{ needsAccountType && (
					<Select
						name="invite.account_type"
						label={ t("views.settings.people.account_type") }
						options={ accountTypeOptions }
						required
					/>
				) }
				<Group justify="flex-end">
					<Submit>{ t("views.settings.people.invite_to_login") }</Submit>
				</Group>
			</Stack>
		</Form>
	)
}
