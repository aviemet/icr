import { useTranslation } from "react-i18next"

import { Grid, Title, Link } from "@/components"
import { Field, Form, Submit } from "@/components/Form"
import { PasswordInput } from "@/components/Inputs"
import { AuthPaperLayout } from "@/features"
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
					<Grid.Col>
						<Field>
							<PasswordInput
								name="user.password"
								placeholder={ t("views.devise.invitations.edit.password") }
								autoComplete="new-password"
								required
							/>
						</Field>
					</Grid.Col>
					<Grid.Col>
						<Field>
							<PasswordInput
								name="user.password_confirmation"
								placeholder={ t("views.devise.invitations.edit.confirm_password") }
								autoComplete="new-password"
								required
							/>
						</Field>
					</Grid.Col>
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
