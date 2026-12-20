import { useTranslation } from "react-i18next"

import { Alert, Avatar, Badge, Group, Stack, Text, Title } from "@/components"
import { WarningTriangleIcon } from "@/components/Icons"

import { type MedPassClient } from "./medPass"

const SEVERE = new Set(["severe", "life_threatening"])

interface ClientBannerProps {
	client: MedPassClient
}

export function ClientBanner({ client }: ClientBannerProps) {
	const { t } = useTranslation()
	const severe = client.allergies.some(allergy => allergy.severity !== null && SEVERE.has(allergy.severity))

	return (
		<Stack gap="sm">
			<Group gap="md" wrap="nowrap">
				<Avatar src={ client.portrait_url } size="lg" radius="md" alt={ client.name }>
					{ client.name.slice(0, 1) }
				</Avatar>
				<Stack gap={ 0 }>
					<Title order={ 3 }>{ client.name }</Title>
					{ client.dob && (
						<Text size="sm" c="dimmed">{ t("views.medications.med_pass.dob", { dob: client.dob }) }</Text>
					) }
					<Text size="xs" c="dimmed">{ t("views.medications.med_pass.verify_identity") }</Text>
				</Stack>
			</Group>
			<Alert
				color={ client.allergies.length === 0 ? "gray" : severe ? "red" : "orange" }
				variant={ severe ? "filled" : "light" }
				icon={ <WarningTriangleIcon /> }
				title={ client.allergies.length === 0
					? t("views.medications.med_pass.no_known_allergies")
					: t("views.medications.med_pass.allergies", { count: client.allergies.length }) }
			>
				{ client.allergies.length > 0 && (
					<Group gap="xs">
						{ client.allergies.map(allergy => (
							<Badge key={ allergy.id } color={ severe ? "white" : "red" } variant={ severe ? "outline" : "light" }>
								{ allergy.name }
								{ allergy.reaction ? `: ${allergy.reaction}` : "" }
							</Badge>
						)) }
					</Group>
				) }
			</Alert>
		</Stack>
	)
}
