import { useTranslation } from "react-i18next"

import { Group, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { Routes } from "@/lib"

type InviteToLoginFormData = {
	invite: {
		email: string
	}
}

type InviteToLoginProps = {
	personSlug: string
	prefillEmail?: string | null
}

export function InviteToLogin({ personSlug, prefillEmail }: InviteToLoginProps) {
	const { t } = useTranslation()

	return (
		<Form<InviteToLoginFormData>
			action={ Routes.inviteSettingsPerson(personSlug) }
			method="post"
			initialData={ {
				invite: {
					email: prefillEmail || "",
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
				<Group justify="flex-end">
					<Submit>{ t("views.settings.people.invite_to_login") }</Submit>
				</Group>
			</Stack>
		</Form>
	)
}
