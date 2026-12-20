import { useTranslation } from "react-i18next"

import { Badge, Button, Card, Group, Modal, Stack, Text } from "@/components"
import { AdministrationSummary } from "@/features/Mar"
import { useAgencyTime, useMediaQuery } from "@/lib/hooks"

import { FollowUpForm } from "./FollowUpForm"
import { canVoid, doseLabel, type MedPassPayload, type MedPassPrescription } from "./medPass"
import { RecordAdministrationForm } from "./RecordAdministrationForm"
import { VoidAdministrationForm } from "./VoidAdministrationForm"

interface PrnCardProps {
	prescription: MedPassPrescription
	administrations: Schema.MarAdministrationsPersisted[]
	clientName: string
	payload: MedPassPayload
	canVoidAny: boolean
	now: Date
}

export function PrnCard({ prescription, administrations, clientName, payload, canVoidAny, now }: PrnCardProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const isMobile = useMediaQuery("(max-width: 48em)")
	const title = `${prescription.medication_name ?? ""} ${doseLabel(prescription)}`.trim()
	const nextAllowedAt = prescription.prn_next_allowed_at ? new Date(prescription.prn_next_allowed_at) : null
	const waiting = nextAllowedAt !== null && nextAllowedAt.getTime() > now.getTime()

	return (
		<Card withBorder padding="sm" radius="md">
			<Stack gap="xs">
				<Group justify="space-between" wrap="nowrap" align="flex-start">
					<Stack gap={ 2 }>
						<Text fw={ 700 }>{ title }</Text>
						{ prescription.prn_indication && <Text size="sm">{ prescription.prn_indication }</Text> }
						<Group gap={ 4 }>
							<Badge size="xs" variant="light">
								{ prescription.prn_max_doses_per_day
									? t("views.medications.med_pass.prn_count_max", { count: prescription.prn_given_today, max: prescription.prn_max_doses_per_day })
									: t("views.medications.med_pass.prn_count", { count: prescription.prn_given_today }) }
							</Badge>
							{ waiting && (
								<Badge size="xs" variant="light" color="orange">
									{ t("views.medications.med_pass.prn_next", { time: agencyTime.time(nextAllowedAt) }) }
								</Badge>
							) }
							{ prescription.controlled && <Badge size="xs" variant="filled" color="red">{ t("views.medications.controlled") }</Badge> }
						</Group>
					</Stack>
					{ payload.gate.allowed && prescription.active && (
						<Modal
							title={ t("views.medications.med_pass.record_title", { medication: title }) }
							fullScreen={ isMobile }
							size="lg"
							trigger={ <Button size="sm" variant={ waiting ? "light" : "filled" }>{ t("views.medications.med_pass.record_prn") }</Button> }
						>
							<RecordAdministrationForm
								clientName={ clientName }
								prescription={ prescription }
								gate={ payload.gate }
								settings={ payload.settings }
								stepUp={ payload.step_up }
								witnessOptions={ payload.witness_options }
								now={ now }
							/>
						</Modal>
					) }
				</Group>

				{ administrations.map(administration => {
					const needsFollowUp = !administration.voided_at && administration.outcome === "given" && !administration.prn_followed_up_at
					const voidable = payload.gate.allowed && canVoid(administration, {
						canReview: canVoidAny,
						currentEmployeeId: payload.current_employee_id,
						graceMinutes: payload.settings.void_grace_minutes,
						now,
					})
					return (
						<Stack key={ administration.id } gap={ 4 }>
							<AdministrationSummary administration={ administration } />
							<Group gap="xs" justify="flex-end">
								{ voidable && (
									<Modal
										title={ t("views.medications.void.title", { medication: title }) }
										size="lg"
										trigger={ <Button size="xs" variant="subtle" color="red">{ t("views.medications.void.button") }</Button> }
									>
										<VoidAdministrationForm
											administration={ administration }
											controlled={ prescription.controlled }
											stepUp={ payload.step_up }
											witnessOptions={ payload.witness_options }
										/>
									</Modal>
								) }
								{ needsFollowUp && (
									<Modal
										title={ t("views.medications.follow_up.title", { medication: title }) }
										trigger={ (
											<Button size="xs" variant="light" color="orange">
												{ administration.prn_follow_up_due_at
													? t("views.medications.follow_up.button_due", { time: agencyTime.time(administration.prn_follow_up_due_at) })
													: t("views.medications.follow_up.button") }
											</Button>
										) }
									>
										<FollowUpForm administration={ administration } />
									</Modal>
								) }
							</Group>
						</Stack>
					)
				}) }
			</Stack>
		</Card>
	)
}
