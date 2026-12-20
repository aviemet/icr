import { useTranslation } from "react-i18next"

import { Badge, Button, Card, Group, Modal, Stack, Text } from "@/components"
import { AdministrationSummary, DoseStatusBadge, isDoseOverdue } from "@/features/Mar"
import { useAgencyTime, useMediaQuery } from "@/lib/hooks"

import { canVoid, doseLabel, effectiveAdministration, type MedPassPayload, type MedPassPrescription } from "./medPass"
import { RecordAdministrationForm } from "./RecordAdministrationForm"
import { VoidAdministrationForm } from "./VoidAdministrationForm"

interface DoseCardProps {
	dose: Schema.MarDosesBoard
	prescription: MedPassPrescription
	clientName: string
	payload: MedPassPayload
	canVoidAny: boolean
	now: Date
}

export function DoseCard({ dose, prescription, clientName, payload, canVoidAny, now }: DoseCardProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const isMobile = useMediaQuery("(max-width: 48em)")
	const overdue = isDoseOverdue(dose, now)
	const recorded = effectiveAdministration(dose)
	const lateLimit = now.getTime() - payload.settings.late_entry_limit_hours * 60 * 60 * 1000
	const recordable = payload.gate.allowed &&
		!recorded &&
		(dose.status === "pending" || (dose.status === "missed" && !dose.reviewed_at)) &&
		new Date(dose.window_starts_at).getTime() <= now.getTime() &&
		new Date(dose.window_ends_at).getTime() >= lateLimit
	const voidable = recorded && payload.gate.allowed && canVoid(recorded, {
		canReview: canVoidAny,
		currentEmployeeId: payload.current_employee_id,
		graceMinutes: payload.settings.void_grace_minutes,
		now,
	})
	const title = `${prescription.medication_name ?? ""} ${doseLabel(prescription)}`.trim()

	return (
		<Card withBorder padding="sm" radius="md" style={ overdue || dose.status === "missed" ? { borderColor: "var(--mantine-color-red-5)" } : undefined }>
			<Stack gap="xs">
				<Group justify="space-between" wrap="nowrap" align="flex-start">
					<Stack gap={ 2 }>
						<Text fw={ 700 }>{ title }</Text>
						<Group gap={ 4 }>
							<Text size="sm" c="dimmed">{ t("views.medications.med_pass.due", { time: agencyTime.time(dose.due_at) }) }</Text>
							{ prescription.route && (
								<Badge size="xs" variant="light" color="gray">
									{ t(`views.clients.show.medical.admin_methods.${prescription.route}`) }
								</Badge>
							) }
							<Badge size="xs" variant="light" color="gray">
								{ t(`views.medications.modes.${prescription.administration_mode}`) }
							</Badge>
							{ prescription.controlled && <Badge size="xs" variant="filled" color="red">{ t("views.medications.controlled") }</Badge> }
						</Group>
					</Stack>
					<DoseStatusBadge status={ dose.status } overdue={ overdue } />
				</Group>

				{ dose.administrations.map(administration => (
					<AdministrationSummary key={ administration.id } administration={ administration } />
				)) }

				<Group gap="xs" justify="flex-end">
					{ voidable && recorded && (
						<Modal
							title={ t("views.medications.void.title", { medication: title }) }
							size="lg"
							trigger={ <Button size="xs" variant="subtle" color="red">{ t("views.medications.void.button") }</Button> }
						>
							<VoidAdministrationForm
								administration={ recorded }
								controlled={ prescription.controlled }
								stepUp={ payload.step_up }
								witnessOptions={ payload.witness_options }
							/>
						</Modal>
					) }
					{ recordable && (
						<Modal
							title={ t("views.medications.med_pass.record_title", { medication: title }) }
							fullScreen={ isMobile }
							size="lg"
							trigger={ <Button size="sm" color={ overdue || dose.status === "missed" ? "red" : "blue" }>{ t("views.medications.med_pass.record") }</Button> }
						>
							<RecordAdministrationForm
								clientName={ clientName }
								prescription={ prescription }
								dose={ dose }
								gate={ payload.gate }
								settings={ payload.settings }
								stepUp={ payload.step_up }
								witnessOptions={ payload.witness_options }
								now={ now }
							/>
						</Modal>
					) }
				</Group>
			</Stack>
		</Card>
	)
}
