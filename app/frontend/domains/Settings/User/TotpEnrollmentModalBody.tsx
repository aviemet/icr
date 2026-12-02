import { router } from "@inertiajs/react"
import axios from "axios"
import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Center, Stack, Text } from "@/components"
import { CheckIcon, CopyIcon } from "@/components/Icons"
import { TextInput } from "@/components/Inputs"
import { useModalContext } from "@/components/Modal"
import { Routes } from "@/lib"
import { useClipboard } from "@/lib/hooks"

import * as classes from "./TotpEnrollmentModalBody.css"

export function TotpEnrollmentModalBody() {
	const { opened } = useModalContext()

	if(!opened) return null

	return <TotpEnrollmentSession />
}

function TotpEnrollmentSession() {
	const { t } = useTranslation()
	const clipboard = useClipboard({ timeout: 1500 })
	const [secret, setSecret] = useState<string | null>(null)
	const [qr, setQr] = useState<string | null>(null)
	const [code, setCode] = useState("")
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		let cancelled = false

		void axios.post(Routes.settingsUserTotp())
			.then(response => {
				if(cancelled) return
				setSecret(response.data.secret)
				setQr(response.data.qr_data_url)
			})
			.catch(() => {
				if(cancelled) return
				setError(t("views.authentication.totp.enroll_failed"))
			})

		return () => {
			cancelled = true
		}
	}, [t])

	if(error) {
		return <Text size="sm" c="red">{ error }</Text>
	}

	if(!qr) {
		return <Text size="sm" c="dimmed">{ t("views.authentication.totp.enrolling") }</Text>
	}

	return (
		<Stack gap="md">
			<Center>
				<img
					className={ classes.qr }
					src={ qr }
					alt="Authenticator QR"
					width={ 180 }
					height={ 180 }
				/>
			</Center>
			{ secret && (
				<Stack gap={ 6 }>
					<Text size="sm" fw={ 600 }>
						{ t("views.authentication.totp.secret_label") }
					</Text>
					<Text size="sm" c="dimmed">
						{ t("views.authentication.totp.secret_hint") }
					</Text>
					<Center>
						<button
							type="button"
							className={ classes.secretButton }
							onClick={ () => clipboard.copy(secret) }
							aria-label={ t("views.authentication.totp.secret_copy_hint") }
						>
							<span className={ classes.secretValue }>
								{ clipboard.copied
									? t("views.authentication.totp.secret_copied")
									: secret }
							</span>
							<span className={ classes.secretIcon } aria-hidden="true">
								{ clipboard.copied
									? <CheckIcon size={ 16 } />
									: <CopyIcon size={ 16 } /> }
							</span>
						</button>
					</Center>
				</Stack>
			) }
			<TextInput
				label={ t("views.authentication.totp.confirm") }
				value={ code }
				onChange={ event => setCode(event.currentTarget.value) }
			/>
			<Button onClick={ () => router.post(Routes.confirmSettingsUserTotp(), { otp_attempt: code }) }>
				{ t("views.authentication.totp.confirm") }
			</Button>
		</Stack>
	)
}
