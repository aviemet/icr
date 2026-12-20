import { Drawer } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { Divider, Link, Stack, Text } from "@/components"
import { AdministrationSummary, DoseStatusBadge, isDoseOverdue } from "@/features/Mar"
import { Routes } from "@/lib"
import { useAgencyTime } from "@/lib/hooks"

import { type MarBoardPrescription } from "./marBoard"

interface MarDoseDrawerProps {
	dose: Schema.MarDosesBoard | null
	prescription: MarBoardPrescription | undefined
	onClose: () => void
}

export function MarDoseDrawer({ dose, prescription, onClose }: MarDoseDrawerProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()

	return (
		<Drawer
			opened={ dose !== null }
			onClose={ onClose }
			position="right"
			size="md"
			title={ prescription?.medication_name ?? t("views.medications.mar.dose") }
		>
			{ dose && (
				<Stack gap="sm">
					<DoseStatusBadge status={ dose.status } overdue={ isDoseOverdue(dose, new Date()) } />
					{ prescription && (
						<Text size="sm">{ [prescription.dose_label, prescription.route].filter(Boolean).join(" - ") }</Text>
					) }
					<Text size="sm">{ t("views.medications.mar.due_at", { time: agencyTime.dateTime(dose.due_at) }) }</Text>
					<Text size="xs" c="dimmed">
						{ t("views.medications.mar.window", {
							start: agencyTime.time(dose.window_starts_at),
							end: agencyTime.time(dose.window_ends_at),
						}) }
					</Text>
					<Divider />
					{ dose.administrations.length === 0
						? <Text size="sm" c="dimmed">{ t("views.medications.mar.no_records") }</Text>
						: dose.administrations.map(administration => (
							<AdministrationSummary key={ administration.id } administration={ administration } />
						)) }
					{ dose.reviewed_at && (
						<>
							<Divider />
							<Text size="sm" fw={ 600 }>{ t("views.medications.mar.review") }</Text>
							<Text size="sm">{ dose.review_notes }</Text>
							<Text size="xs" c="dimmed">{ agencyTime.dateTime(dose.reviewed_at) }</Text>
						</>
					) }
					{ dose.incident_report_id && (
						<Link href={ Routes.incidentReport(dose.incident_report_id) }>
							{ t("views.medications.mar.incident_report") }
						</Link>
					) }
				</Stack>
			) }
		</Drawer>
	)
}
