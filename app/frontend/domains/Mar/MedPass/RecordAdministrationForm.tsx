import { useTranslation } from "react-i18next"

import { Alert, Grid, Stack, Text } from "@/components"
import { Form, FormConsumer, Submit } from "@/components/Form"
import { Checkbox, DateTimeInput, SegmentedControl, TextInput, Textarea } from "@/components/Inputs"
import { StepUpField, WitnessFields, type StepUpState } from "@/features/Mar"
import { Routes } from "@/lib"
import { useAgencyTime } from "@/lib/hooks"

import { type MedPassGate, type MedPassPrescription, type MedPassSettings } from "./medPass"
import { RightsChecklist } from "./RightsChecklist"

const SCHEDULED_OUTCOMES = ["given", "refused", "held", "not_available", "client_away"] as const
const PRN_OUTCOMES = ["given", "refused"] as const

interface RecordAdministrationFormProps {
	clientName: string
	prescription: MedPassPrescription
	dose?: Schema.MarDosesBoard
	gate: MedPassGate
	settings: MedPassSettings
	stepUp: StepUpState
	witnessOptions: Schema.EmployeesMember[]
	now: Date
}

export function RecordAdministrationForm({
	clientName,
	prescription,
	dose,
	gate,
	settings,
	stepUp,
	witnessOptions,
	now,
}: RecordAdministrationFormProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const outcomes = prescription.prn ? PRN_OUTCOMES : SCHEDULED_OUTCOMES
	const late = dose ? new Date(dose.window_ends_at).getTime() < now.getTime() : false
	const replacedIds = new Set(dose?.administrations.map(administration => administration.replaces_id).filter(Boolean))
	const replaces = dose?.administrations.find(administration => administration.voided_at && !replacedIds.has(administration.id))
	const nextAllowedAt = prescription.prn_next_allowed_at ? new Date(prescription.prn_next_allowed_at) : null
	const tooSoon = nextAllowedAt !== null && nextAllowedAt.getTime() > now.getTime()
	const atDailyMax = prescription.prn_max_doses_per_day !== null && prescription.prn_given_today >= prescription.prn_max_doses_per_day

	return (
		<Form
			action={ Routes.marAdministrations() }
			method="post"
			initialData={ {
				prescription_id: prescription.id,
				dose_id: dose?.id ?? "",
				replaces_id: replaces?.id ?? "",
				outcome: "given",
				occurred_at: now.toISOString(),
				reason: "",
				prn_reason: "",
				notes: "",
				attested: false,
				step_up_password: "",
				witness_id: "",
				witness_password: "",
			} }
		>
			<FormConsumer>
				{ ({ getFormData }) => {
					const outcome = getFormData().outcome
					const given = outcome === "given"
					const reasonRequired = !given || late || gate.off_shift

					return (
						<Stack gap="md">
							<RightsChecklist clientName={ clientName } prescription={ prescription } dose={ dose } />

							{ late && <Alert color="orange" variant="light">{ t("views.medications.med_pass.late_warning") }</Alert> }
							{ gate.off_shift && <Alert color="yellow" variant="light">{ t("views.medications.med_pass.off_shift_warning") }</Alert> }
							{ prescription.prn && (tooSoon || atDailyMax) && given && (
								<Alert color="red" variant="light">
									{ tooSoon
										? t("views.medications.med_pass.prn_too_soon", { time: agencyTime.time(nextAllowedAt) })
										: t("views.medications.med_pass.prn_daily_max", { max: prescription.prn_max_doses_per_day }) }
								</Alert>
							) }

							<SegmentedControl
								name="outcome"
								label={ t("views.medications.med_pass.outcome") }
								options={ outcomes.map(value => ({ value, label: t(`views.medications.outcomes.${value}`) })) }
								fullWidth
							/>

							<Grid>
								<Grid.Col span={ { xs: 12, sm: 6 } }>
									<DateTimeInput
										name="occurred_at"
										label={ t("views.medications.med_pass.occurred_at") }
										description={ t("views.medications.med_pass.occurred_at_hint", { hours: settings.late_entry_limit_hours }) }
										required
									/>
								</Grid.Col>
								{ prescription.prn && given && (
									<Grid.Col span={ { xs: 12, sm: 6 } }>
										<TextInput
											name="prn_reason"
											label={ t("views.medications.med_pass.prn_reason") }
											description={ prescription.prn_indication ?? undefined }
											required
										/>
									</Grid.Col>
								) }
								<Grid.Col span={ 12 }>
									<Textarea
										name="reason"
										label={ given ? t("views.medications.med_pass.reason_late") : t("views.medications.med_pass.reason_not_given") }
										required={ reasonRequired }
										minRows={ 2 }
									/>
								</Grid.Col>
								<Grid.Col span={ 12 }>
									<Textarea name="notes" label={ t("views.medications.med_pass.notes") } minRows={ 2 } />
								</Grid.Col>
							</Grid>

							{ prescription.controlled && given && <StepUpField stepUp={ stepUp } /> }
							{ prescription.controlled && given && settings.witness_controlled_administration && (
								<WitnessFields witnessOptions={ witnessOptions } />
							) }

							<Checkbox
								name="attested"
								label={ (
									<Text size="sm" fw={ 600 }>
										{ given
											? t("views.medications.med_pass.attest_given")
											: t("views.medications.med_pass.attest_not_given") }
									</Text>
								) }
							/>
							<Submit color={ given ? "green" : "orange" }>
								{ t("views.medications.med_pass.submit", { outcome: t(`views.medications.outcomes.${String(outcome)}`) }) }
							</Submit>
						</Stack>
					)
				} }
			</FormConsumer>
		</Form>
	)
}
