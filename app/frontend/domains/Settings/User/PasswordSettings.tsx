import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { PasswordInput } from "@/components/Inputs"
import { Routes } from "@/lib"

export function PasswordSettings() {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsAccountPassword() }
			method="patch"
			initialData={ {
				password: "",
				password_confirmation: "",
			} }
		>
			<Grid>
				<Grid.Col span={ 12 }>
					<PasswordInput
						name="password"
						label={ t("views.authentication.password.new") }
						autoComplete="new-password"
						required
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<PasswordInput
						name="password_confirmation"
						label={ t("views.authentication.password.confirm") }
						autoComplete="new-password"
						required
					/>
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Submit>{ t("views.authentication.password.submit") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
