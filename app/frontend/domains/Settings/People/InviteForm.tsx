import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { Routes } from "@/lib"

type InviteFormData = {
	invite: {
		first_name: string
		middle_name: string
		last_name: string
		nick_name: string
		email: string
	}
}

export function InviteForm() {
	const { t } = useTranslation()

	return (
		<Form<InviteFormData>
			action={ Routes.inviteSettingsPeople() }
			method="post"
			initialData={ {
				invite: {
					first_name: "",
					middle_name: "",
					last_name: "",
					nick_name: "",
					email: "",
				},
			} }
		>
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 4 } }>
					<TextInput name="invite.first_name" label={ t("views.common.person.first_name") } required />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 4 } }>
					<TextInput name="invite.middle_name" label={ t("views.common.person.middle_name") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 4 } }>
					<TextInput name="invite.last_name" label={ t("views.common.person.last_name") } required />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput name="invite.nick_name" label={ t("views.common.person.nick_name") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput
						name="invite.email"
						label={ t("views.settings.people.invite_email") }
						type="email"
						required
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Submit>{ t("views.settings.people.send_invite") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
