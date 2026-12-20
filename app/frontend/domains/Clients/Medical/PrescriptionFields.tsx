import { useTranslation } from "react-i18next"

import { Divider, Grid, Stack, Text } from "@/components"
import { useFormField } from "@/components/Form"
import {
	DateInput,
	NumberInput,
	SegmentedControl,
	Select,
	Switch,
	TextInput,
	Textarea,
} from "@/components/Inputs"
import { DoctorsDropdown } from "@/components/Inputs/Dropdowns"

import {
	ADMIN_METHOD_OPTIONS,
	AMOUNT_UNIT_OPTIONS,
	CONTROLLED_SCHEDULE_OPTIONS,
	FREQ_PERIOD_OPTIONS,
} from "./prescriptionHelpers"
import { ScheduleFields } from "./ScheduleFields"

interface PrescriptionFieldsProps {
	marEnabled: boolean
	pharmacyOptions: Schema.PharmaciesOptions[]
}

export function PrescriptionFields({ marEnabled, pharmacyOptions }: PrescriptionFieldsProps) {
	const { t } = useTranslation()
	const [freqPeriod] = useFormField("prescription.dosage.freq_period")
	const [controlledSchedule] = useFormField("prescription.controlled_schedule")
	const prn = freqPeriod === "as_needed"
	const controlled = typeof controlledSchedule === "string" && controlledSchedule !== ""

	const translated = (options: { value: string }[], scope: string) => options.map(option => ({
		value: option.value,
		label: t(`views.clients.show.medical.${scope}.${option.value}`),
	}))

	return (
		<Stack gap="md">
			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput name="prescription.medication.name" label={ t("views.clients.show.medical.medication") } required />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput name="prescription.medication.generic_name" label={ t("views.clients.show.medical.generic_name") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 6, sm: 3 } }>
					<NumberInput name="prescription.dosage.amount" label={ t("views.clients.show.medical.amount") } required />
				</Grid.Col>
				<Grid.Col span={ { xs: 6, sm: 3 } }>
					<Select
						name="prescription.dosage.amount_unit"
						label={ t("views.clients.show.medical.unit") }
						options={ translated(AMOUNT_UNIT_OPTIONS, "amount_units") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<Select
						name="prescription.dosage.administration_method"
						label={ t("views.clients.show.medical.administration_method") }
						options={ translated(ADMIN_METHOD_OPTIONS, "admin_methods") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 6, sm: 3 } }>
					<NumberInput name="prescription.dosage.freq_amount" label={ t("views.clients.show.medical.frequency_amount") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 6, sm: 3 } }>
					<Select
						name="prescription.dosage.freq_period"
						label={ t("views.clients.show.medical.frequency_period") }
						options={ translated(FREQ_PERIOD_OPTIONS, "freq_periods") }
					/>
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<DoctorsDropdown name="prescription.doctor_id" required />
				</Grid.Col>
			</Grid>

			{ marEnabled && (
				<>
					<Divider label={ t("views.medications.orders.administration") } labelPosition="left" />
					<Grid>
						<Grid.Col span={ 12 }>
							<SegmentedControl
								name="prescription.administration_mode"
								label={ t("views.medications.orders.mode") }
								options={ [
									{ value: "assisted_self", label: t("views.medications.modes.assisted_self") },
									{ value: "staff_administered", label: t("views.medications.modes.staff_administered") },
								] }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 4 } }>
							<Select
								name="prescription.controlled_schedule"
								label={ t("views.medications.orders.controlled_schedule") }
								placeholder={ t("views.medications.orders.not_controlled") }
								options={ CONTROLLED_SCHEDULE_OPTIONS.map(option => ({
									value: option.value,
									label: t(`views.medications.controlled_schedules.${option.value}`),
								})) }
								clearable
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 6, sm: 4 } }>
							<NumberInput
								name="prescription.units_per_dose"
								label={ t("views.medications.orders.units_per_dose") }
								min={ 0 }
								decimalScale={ 2 }
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 6, sm: 4 } }>
							<Switch
								name="prescription.track_inventory"
								label={ t("views.medications.orders.track_inventory") }
								description={ controlled ? t("views.medications.orders.controlled_tracks_inventory") : undefined }
								disabled={ controlled }
								mt="lg"
							/>
						</Grid.Col>
					</Grid>

					{ prn
						? (
							<Grid>
								<Grid.Col span={ 12 }>
									<TextInput
										name="prescription.prn_indication"
										label={ t("views.medications.orders.prn_indication") }
										description={ t("views.medications.orders.prn_indication_hint") }
										required
									/>
								</Grid.Col>
								<Grid.Col span={ { xs: 12, sm: 4 } }>
									<NumberInput
										name="prescription.prn_min_interval_minutes"
										label={ t("views.medications.orders.prn_min_interval") }
										min={ 0 }
									/>
								</Grid.Col>
								<Grid.Col span={ { xs: 12, sm: 4 } }>
									<NumberInput
										name="prescription.prn_max_doses_per_day"
										label={ t("views.medications.orders.prn_max_per_day") }
										min={ 1 }
									/>
								</Grid.Col>
								<Grid.Col span={ { xs: 12, sm: 4 } }>
									<NumberInput
										name="prescription.prn_follow_up_minutes"
										label={ t("views.medications.orders.prn_follow_up") }
										min={ 0 }
									/>
								</Grid.Col>
							</Grid>
						)
						: (
							<Stack gap="xs">
								<Text size="sm" fw={ 600 }>{ t("views.medications.orders.schedule_title") }</Text>
								<ScheduleFields prefix="prescription.schedule" />
							</Stack>
						) }

					<Grid>
						<Grid.Col span={ { xs: 12, sm: 6 } }>
							<Select
								name="prescription.pharmacy_id"
								label={ t("views.medications.orders.pharmacy") }
								options={ pharmacyOptions.map(pharmacy => ({ value: pharmacy.id, label: pharmacy.name })) }
								searchable
								clearable
							/>
						</Grid.Col>
						<Grid.Col span={ { xs: 12, sm: 6 } }>
							<TextInput name="prescription.rx_number" label={ t("views.medications.orders.rx_number") } />
						</Grid.Col>
						<Grid.Col span={ 12 }>
							<Textarea
								name="prescription.instructions"
								label={ t("views.medications.orders.instructions") }
								description={ t("views.medications.orders.instructions_hint") }
								minRows={ 2 }
							/>
						</Grid.Col>
					</Grid>
				</>
			) }

			<Grid>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<DateInput name="prescription.starts_at" label={ t("views.common.dates.starts") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<DateInput name="prescription.ends_at" label={ t("views.common.dates.ends") } />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea name="prescription.dosage.notes" label={ t("views.clients.show.medical.notes") } minRows={ 2 } />
				</Grid.Col>
			</Grid>
		</Stack>
	)
}
