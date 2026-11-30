import { useTranslation } from "react-i18next"

import { Grid, Title, Link, Box } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { AuthPaperLayout } from "@/features"
import { Routes, withLayout } from "@/lib"

interface IConfirmationsNew {
	user: Schema.User
}

const ConfirmationsNew = ({ user }: IConfirmationsNew) => {
	const { t } = useTranslation()

	return (
		<AuthPaperLayout bottomLinks={ [
			<Link href={ Routes.newUserRegistration() } key="register">
				{ t("views.devise.login.register") }
			</Link>,
			<Link href={ Routes.newUserSession() } key="login">
				{ t("views.devise.shared.login") }
			</Link>,
		] }>
			<Form action={ Routes.userConfirmation() } method="post" initialData={ { user } }>
				<Grid>

					<Grid.Col>
						<Box>
							<Title order={ 3 }>{ t("views.devise.confirmations.new.title") }</Title>
							<p>{ t("views.devise.confirmations.new.body_sent") }</p>
							<p>{ t("views.devise.confirmations.new.body_resend") }</p>
						</Box>
					</Grid.Col>

					<Grid.Col>
						<Box>
							<TextInput
								name="user.email"
								placeholder={ t("views.devise.shared.email") }
								autoComplete="Email"
								required
							/>
						</Box>
					</Grid.Col>

					<Grid.Col>
						<Box>
							<Submit className="large">{ t("views.devise.confirmations.new.submit") }</Submit>
						</Box>
					</Grid.Col>

				</Grid>
			</Form>
		</AuthPaperLayout>
	)
}

export default withLayout(ConfirmationsNew, "auth")
