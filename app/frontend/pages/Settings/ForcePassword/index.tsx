import { useTranslation } from "react-i18next"

import { Grid, Title } from "@/components"
import { Form, Field, Submit } from "@/components/Form"
import { PasswordInput } from "@/components/Inputs"
import { AuthPaperLayout } from "@/features"
import { Routes, withLayout } from "@/lib"

const ForcePassword = () => {
	const { t } = useTranslation()

	return (
		<AuthPaperLayout>
			<Form
				action={ Routes.settingsForcePassword() }
				method="patch"
				initialData={ { user: { password: "", password_confirmation: "" } } }
			>
				<Grid>
					<Grid.Col>
						<Title order={ 1 } size="h2">
							{ t("views.authentication.force_password.title") }
						</Title>
					</Grid.Col>
					<Grid.Col>
						<Field>
							<PasswordInput
								name="user.password"
								label={ t("views.authentication.password.new") }
								autoComplete="new-password"
								required
							/>
						</Field>
					</Grid.Col>
					<Grid.Col>
						<Field>
							<PasswordInput
								name="user.password_confirmation"
								label={ t("views.authentication.password.confirm") }
								autoComplete="new-password"
								required
							/>
						</Field>
					</Grid.Col>
					<Grid.Col>
						<Submit className="large">
							{ t("views.authentication.force_password.submit") }
						</Submit>
					</Grid.Col>
				</Grid>
			</Form>
		</AuthPaperLayout>
	)
}

export default withLayout(ForcePassword, "auth")
