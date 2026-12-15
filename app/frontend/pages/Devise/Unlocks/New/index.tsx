import { useTranslation } from "react-i18next"

import { Box, Grid, Link, Title } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { AuthPaperLayout } from "@/features"
import { Routes, withLayout } from "@/lib"

interface IUnlocksNew {
	user: Schema.User
}

const UnlocksNew = ({ user }: IUnlocksNew) => {
	const { t } = useTranslation()

	return (
		<AuthPaperLayout bottomLinks={ [
			<Link href={ Routes.newUserSession() } key="login">
				{ t("views.devise.shared.login") }
			</Link>,
		] }>
			<Form action={ Routes.userUnlock() } method="post" initialData={ { user } }>
				<Grid>

					<Grid.Col>
						<Box>
							<Title order={ 3 }>{ t("views.devise.unlocks.new.title") }</Title>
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
							<Submit className="large">{ t("views.devise.unlocks.new.submit") }</Submit>
						</Box>
					</Grid.Col>

				</Grid>
			</Form>
		</AuthPaperLayout>
	)
}

export default withLayout(UnlocksNew, "auth")
