import { router } from "@inertiajs/react"
import axios from "axios"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Grid, Title, Link, Text } from "@/components"
import { Form, Submit } from "@/components/Form"
import { Checkbox, Field, PasswordInput, TextInput } from "@/components/Inputs"
import { AuthPaperLayout } from "@/features"
import { Routes, withLayout } from "@/lib"
import { usePageProps } from "@/lib/hooks"
import { getWebauthnAssertion } from "@/lib/webauthn"

type LoginProps = {
	login_step?: string
	pending_email?: string
	two_factor_methods?: string[]
}

const defaultData = {
	user: {
		email: "",
		password: "",
		remember_me: false,
	},
}

const Login = () => {
	const { t } = useTranslation()
	const { settings } = usePageProps()
	const {
		login_step = "credentials",
		pending_email,
		two_factor_methods = [],
	} = usePageProps() as LoginProps
	const [otp, setOtp] = useState("")
	const [recoveryCode, setRecoveryCode] = useState("")

	const signInWithPasskey = async () => {
		const optionsResponse = await axios.post(Routes.webauthnOptionsUserSession())
		const credential = await getWebauthnAssertion(optionsResponse.data)
		router.post(Routes.webauthnUserSession(), { credential })
	}

	useEffect(() => {
		if(login_step !== "credentials") return
		if(typeof PublicKeyCredential === "undefined") return

		const abortController = new AbortController()
		let cancelled = false

		const startConditionalPasskey = async () => {
			const available = await PublicKeyCredential.isConditionalMediationAvailable?.()
			if(!available || cancelled) return

			try {
				const optionsResponse = await axios.post(Routes.webauthnOptionsUserSession())
				if(cancelled) return

				const credential = await getWebauthnAssertion(optionsResponse.data, {
					mediation: "conditional",
					signal: abortController.signal,
				})
				if(cancelled) return

				router.post(Routes.webauthnUserSession(), { credential })
			} catch{
				// Autofill cancel/abort is expected; password login stays available.
			}
		}

		void startConditionalPasskey()

		return () => {
			cancelled = true
			abortController.abort()
		}
	}, [login_step])

	if(login_step === "two_factor") {
		return (
			<AuthPaperLayout>
				<Grid>
					<Grid.Col>
						<Title order={ 1 } size="h2">
							{ t("views.devise.login.two_factor_title") }
						</Title>
						{ pending_email && (
							<Text size="sm" c="dimmed">{ pending_email }</Text>
						) }
					</Grid.Col>
					{ two_factor_methods.includes("totp") && (
						<Grid.Col>
							<TextInput
								label={ t("views.devise.login.otp") }
								value={ otp }
								onChange={ event => setOtp(event.currentTarget.value) }
							/>
							<Button
								mt="sm"
								onClick={ () => router.post(Routes.twoFactorUserSession(), { otp_attempt: otp }) }
							>
								{ t("views.devise.login.verify") }
							</Button>
						</Grid.Col>
					) }
					{ two_factor_methods.includes("recovery") && (
						<Grid.Col>
							<TextInput
								label={ t("views.devise.login.recovery_code") }
								value={ recoveryCode }
								onChange={ event => setRecoveryCode(event.currentTarget.value) }
							/>
							<Button
								mt="sm"
								variant="light"
								onClick={ () => router.post(Routes.twoFactorUserSession(), { recovery_code: recoveryCode }) }
							>
								{ t("views.devise.login.verify") }
							</Button>
						</Grid.Col>
					) }
				</Grid>
			</AuthPaperLayout>
		)
	}

	return (
		<AuthPaperLayout bottomLinks={ [
			<Link href={ Routes.newUserPassword() } key="reset">
				{ t("views.devise.login.reset_password") }
			</Link>,
		] }>
			<Form action={ Routes.newUserSession() } method="post" initialData={ defaultData }>
				<Grid>
					<Grid.Col>
						<Title order={ 1 } size="h2">
							{ settings.company_name }
						</Title>
						<Text size="sm" c="dimmed">
							{ t("views.devise.login.subtitle") }
						</Text>
					</Grid.Col>

					<Grid.Col>
						<Field>
							<TextInput
								name="user.email"
								placeholder={ t("views.devise.shared.email") }
								autoFocus
								type="email"
								autoComplete="username webauthn"
								disableAutofill={ false }
								required
								pattern=".+@.+\..+"
							/>
						</Field>
					</Grid.Col>

					<Grid.Col>
						<Field>
							<PasswordInput
								name="user.password"
								placeholder={ t("views.devise.login.password") }
								autoComplete="current-password"
								required
							/>
						</Field>
					</Grid.Col>

					<Grid.Col>
						<Field>
							<Checkbox name="user.remember_me" label={ t("views.devise.login.remember_me") } />
						</Field>
					</Grid.Col>

					<Grid.Col>
						<Box>
							<Field>
								<Submit className="large">{ t("views.devise.login.submit") }</Submit>
							</Field>
						</Box>
					</Grid.Col>

					<Grid.Col>
						<Button
							variant="subtle"
							fullWidth
							onClick={ () => void signInWithPasskey() }
						>
							{ t("views.devise.login.passkey") }
						</Button>
					</Grid.Col>
				</Grid>
			</Form>
		</AuthPaperLayout>
	)
}

export default withLayout(Login, "auth")
