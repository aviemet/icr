import { useTranslation } from "react-i18next"

import { Grid, Title, Link } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Field } from "@/components/Inputs"
import { AuthPaperLayout, PasswordPairFields } from "@/features"
import { Routes, withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

const InvitationsEdit = () => {
	const { t } = useTranslation()
	const { invitation_token } = usePageProps() as { invitation_token?: string }

	return (
		<AuthPaperLayout bottomLinks={ [
			<Link href={ Routes.newUserSession() } key="login">
				{ t("views.devise.shared.login") }
			</Link>,
		] }>
			<Form
				action={ Routes.userInvitation() }
				method="put"
				initialData={ {
					user: {
						invitation_token: invitation_token || "",
						password: "",
						password_confirmation: "",
					},
				} }
			>
				<Grid>
					<Grid.Col>
						<Title>{ t("views.devise.invitations.edit.title") }</Title>
					</Grid.Col>
					<PasswordPairFields
						passwordPlaceholder={ t("views.devise.invitations.edit.password") }
						confirmationPlaceholder={ t("views.devise.invitations.edit.confirm_password") }
					/>
					<Grid.Col>
						<Field>
							<Submit className="large">{ t("views.devise.invitations.edit.submit") }</Submit>
						</Field>
					</Grid.Col>
				</Grid>
			</Form>
		</AuthPaperLayout>
	)
}

export default withLayout(InvitationsEdit, "auth")
