import { Grid } from "@/components"
import { Field, PasswordInput } from "@/components/Inputs"

interface PasswordPairFieldsProps {
	passwordLabel?: string
	passwordPlaceholder?: string
	confirmationLabel?: string
	confirmationPlaceholder?: string
}

export function PasswordPairFields({
	passwordLabel,
	passwordPlaceholder,
	confirmationLabel,
	confirmationPlaceholder,
}: PasswordPairFieldsProps) {
	return (
		<>
			<Grid.Col>
				<Field>
					<PasswordInput
						name="user.password"
						label={ passwordLabel }
						placeholder={ passwordPlaceholder }
						autoComplete="new-password"
						required
					/>
				</Field>
			</Grid.Col>
			<Grid.Col>
				<Field>
					<PasswordInput
						name="user.password_confirmation"
						label={ confirmationLabel }
						placeholder={ confirmationPlaceholder }
						autoComplete="new-password"
						required
					/>
				</Field>
			</Grid.Col>
		</>
	)
}
