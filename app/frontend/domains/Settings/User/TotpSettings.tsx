import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Box, Button, Modal, Stack, Text } from "@/components"
import { Routes } from "@/lib"

import * as classes from "./FactorBands.css"
import { TotpEnrollmentModalBody } from "./TotpEnrollmentModalBody"

interface TotpSettingsProps {
	enrolled: boolean
}

export function TotpSettings({ enrolled }: TotpSettingsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="md" className={ classes.fill }>
			{ enrolled
				? (
					<>
						<Text size="sm">{ t("views.authentication.totp.enrolled") }</Text>
						<Box className={ classes.actions }>
							<Button
								color="red"
								variant="light"
								onClick={ () => router.delete(Routes.settingsUserTotp()) }
							>
								{ t("views.authentication.totp.remove") }
							</Button>
						</Box>
					</>
				)
				: (
					<Box className={ classes.actions }>
						<Modal
							title={ t("views.authentication.totp.title") }
							trigger={ (
								<Button>
									{ t("views.authentication.totp.enroll") }
								</Button>
							) }
						>
							<TotpEnrollmentModalBody />
						</Modal>
					</Box>
				) }
		</Stack>
	)
}
