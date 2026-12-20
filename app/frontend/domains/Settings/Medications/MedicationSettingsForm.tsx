import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { MultiSelect, NumberInput, Switch } from "@/components/Inputs"
import { FormBandSection } from "@/features"
import { Routes } from "@/lib"

export interface RequirementOption {
	value: string
	label: string
}

const MINUTE_FIELDS = [
	"mar_window_before_minutes",
	"mar_window_after_minutes",
	"mar_missed_after_minutes",
	"mar_escalate_on_call_minutes",
] as const

const NOTIFICATION_FIELDS = [
	"notifications_mar_due",
	"notifications_mar_overdue",
	"notifications_mar_missed",
	"notifications_mar_discrepancy",
	"notifications_mar_prn_follow_up",
	"notifications_mar_low_supply",
] as const

interface MedicationSettingsFormProps {
	settings: Schema.Setting
	requirementOptions: RequirementOption[]
}

export function MedicationSettingsForm({ settings, requirementOptions }: MedicationSettingsFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ Routes.settingsMedications() }
			method="patch"
			initialData={ {
				settings: {
					mar_window_before_minutes: settings.mar_window_before_minutes,
					mar_window_after_minutes: settings.mar_window_after_minutes,
					mar_missed_after_minutes: settings.mar_missed_after_minutes,
					mar_escalate_on_call_minutes: settings.mar_escalate_on_call_minutes,
					mar_late_entry_limit_hours: settings.mar_late_entry_limit_hours,
					mar_require_active_shift: settings.mar_require_active_shift,
					mar_witness_controlled_administration: settings.mar_witness_controlled_administration,
					mar_prn_follow_up_minutes: settings.mar_prn_follow_up_minutes,
					mar_refill_threshold_days: settings.mar_refill_threshold_days,
					mar_void_grace_minutes: settings.mar_void_grace_minutes,
					mar_reauthentication_minutes: settings.mar_reauthentication_minutes,
					mar_requirement_ids: settings.mar_requirement_ids,
					notifications_mar_due: settings.notifications_mar_due,
					notifications_mar_overdue: settings.notifications_mar_overdue,
					notifications_mar_missed: settings.notifications_mar_missed,
					notifications_mar_discrepancy: settings.notifications_mar_discrepancy,
					notifications_mar_prn_follow_up: settings.notifications_mar_prn_follow_up,
					notifications_mar_low_supply: settings.notifications_mar_low_supply,
				},
			} }
		>
			<FormBandSection
				title={ t("views.medications.settings.sections.timing.title") }
				description={ t("views.medications.settings.sections.timing.description") }
			>
				<Grid>
					{ MINUTE_FIELDS.map(field => (
						<Grid.Col key={ field } span={ { xs: 12, sm: 6, md: 3 } }>
							<NumberInput
								name={ `settings.${field}` }
								label={ t(`views.medications.settings.fields.${field}`) }
								min={ 0 }
								max={ 720 }
								required
							/>
						</Grid.Col>
					)) }
					<Grid.Col span={ { xs: 12, sm: 6, md: 3 } }>
						<NumberInput
							name="settings.mar_late_entry_limit_hours"
							label={ t("views.medications.settings.fields.mar_late_entry_limit_hours") }
							min={ 1 }
							max={ 168 }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 3 } }>
						<NumberInput
							name="settings.mar_prn_follow_up_minutes"
							label={ t("views.medications.settings.fields.mar_prn_follow_up_minutes") }
							min={ 0 }
							max={ 720 }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 3 } }>
						<NumberInput
							name="settings.mar_refill_threshold_days"
							label={ t("views.medications.settings.fields.mar_refill_threshold_days") }
							min={ 0 }
							max={ 90 }
							required
						/>
					</Grid.Col>
				</Grid>
			</FormBandSection>

			<FormBandSection
				divided
				title={ t("views.medications.settings.sections.safeguards.title") }
				description={ t("views.medications.settings.sections.safeguards.description") }
			>
				<Grid>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<Switch
							name="settings.mar_require_active_shift"
							label={ t("views.medications.settings.fields.mar_require_active_shift") }
							description={ t("views.medications.settings.hints.mar_require_active_shift") }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<Switch
							name="settings.mar_witness_controlled_administration"
							label={ t("views.medications.settings.fields.mar_witness_controlled_administration") }
							description={ t("views.medications.settings.hints.mar_witness_controlled_administration") }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<NumberInput
							name="settings.mar_void_grace_minutes"
							label={ t("views.medications.settings.fields.mar_void_grace_minutes") }
							min={ 0 }
							max={ 240 }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<NumberInput
							name="settings.mar_reauthentication_minutes"
							label={ t("views.medications.settings.fields.mar_reauthentication_minutes") }
							min={ 1 }
							max={ 120 }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, md: 4 } }>
						<MultiSelect
							name="settings.mar_requirement_ids"
							label={ t("views.medications.settings.fields.mar_requirement_ids") }
							description={ t("views.medications.settings.hints.mar_requirement_ids") }
							options={ requirementOptions }
							searchable
							clearable
						/>
					</Grid.Col>
				</Grid>
			</FormBandSection>

			<FormBandSection
				divided
				title={ t("views.medications.settings.sections.notifications.title") }
				description={ t("views.medications.settings.sections.notifications.description") }
			>
				<Grid>
					{ NOTIFICATION_FIELDS.map(field => (
						<Grid.Col key={ field } span={ { xs: 12, sm: 6, md: 4 } }>
							<Switch name={ `settings.${field}` } label={ t(`views.medications.settings.fields.${field}`) } />
						</Grid.Col>
					)) }
					<Grid.Col span={ 12 }>
						<Submit>{ t("views.medications.settings.save") }</Submit>
					</Grid.Col>
				</Grid>
			</FormBandSection>
		</Form>
	)
}
