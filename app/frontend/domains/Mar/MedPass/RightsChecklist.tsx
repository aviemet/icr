import { useTranslation } from "react-i18next"

import { Paper, SimpleGrid, Stack, Text } from "@/components"
import { useAgencyTime } from "@/lib/hooks"

import { doseLabel, type MedPassPrescription } from "./medPass"

interface RightsChecklistProps {
	clientName: string
	prescription: MedPassPrescription
	dose?: Schema.MarDosesBoard
}

export function RightsChecklist({ clientName, prescription, dose }: RightsChecklistProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const rights = [
		{ key: "client", value: clientName },
		{
			key: "medication",
			value: [prescription.medication_name, prescription.generic_name ? `(${prescription.generic_name})` : ""].filter(Boolean).join(" "),
		},
		{ key: "dose", value: doseLabel(prescription) },
		{ key: "route", value: prescription.route ? t(`views.clients.show.medical.admin_methods.${prescription.route}`) : "-" },
		{
			key: "time",
			value: dose
				? t("views.medications.med_pass.time_window", {
					due: agencyTime.time(dose.due_at),
					start: agencyTime.time(dose.window_starts_at),
					end: agencyTime.time(dose.window_ends_at),
				})
				: prescription.prn_indication ?? t("views.medications.prn"),
		},
	]

	return (
		<Paper withBorder p="sm" radius="sm">
			<SimpleGrid cols={ { base: 1, sm: 2 } } spacing="xs">
				{ rights.map(right => (
					<Stack key={ right.key } gap={ 0 }>
						<Text size="xs" c="dimmed" tt="uppercase">{ t(`views.medications.rights.${right.key}`) }</Text>
						<Text size="sm" fw={ 600 }>{ right.value }</Text>
					</Stack>
				)) }
			</SimpleGrid>
			{ prescription.instructions && (
				<Text size="sm" mt="xs">{ t("views.medications.med_pass.instructions", { instructions: prescription.instructions }) }</Text>
			) }
		</Paper>
	)
}
