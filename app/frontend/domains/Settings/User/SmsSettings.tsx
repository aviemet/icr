import { useTranslation } from "react-i18next"

import { Badge, Box, Button, Group, Stack, Text } from "@/components"

import * as classes from "./FactorBands.css"

export function SmsSettings() {
	const { t } = useTranslation()

	return (
		<Stack gap="md" className={ classes.fill }>
			<Group>
				<Badge variant="light" color="gray">{ t("views.authentication.sms.coming_soon") }</Badge>
			</Group>
			<Text c="dimmed" size="sm">{ t("views.authentication.sms.empty") }</Text>
			<Box className={ classes.actions }>
				<Button disabled>{ t("views.authentication.sms.enroll") }</Button>
			</Box>
		</Stack>
	)
}
