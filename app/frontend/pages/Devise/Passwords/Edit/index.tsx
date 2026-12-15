import { useTranslation } from "react-i18next"

import { Grid, Title, Link } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Field } from "@/components/Inputs"
import { AuthPaperLayout, PasswordPairFields } from "@/features"
import { Routes, withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"

const PasswordsEdit = () => {
	const { t } = useTranslation()
	const { reset_password_token } = usePageProps() as { reset_password_token?: string }

	return (
		<AuthPaperLayout bottomLinks={ [
			<Link href={ Routes.newUserSession() } key="login">
				{ t("views.devise.shared.login") }
			</Link>,
		] }>
			<Form
				action={ Routes.userPassword() }
				method="put"
				initialData={ {
					user: {
						reset_password_token: reset_password_token || "",
						password: "",
						password_confirmation: "",
					},
				} }
			>
				<Grid>
					<Grid.Col>
						<Title>{ t("views.devise.passwords.edit.title") }</Title>
					</Grid.Col>
					<PasswordPairFields
						passwordPlaceholder={ t("views.devise.passwords.edit.password") }
						confirmationPlaceholder={ t("views.devise.passwords.edit.confirm_password") }
					/>
					<Grid.Col>
						<Field>
							<Submit className="large">{ t("views.devise.passwords.edit.submit") }</Submit>
						</Field>
					</Grid.Col>
				</Grid>
			</Form>
		</AuthPaperLayout>
	)
}

export default withLayout(PasswordsEdit, "auth")
