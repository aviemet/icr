import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Grid, Group, Stack, Text } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateInput, MultiSelect, NumberInput, Select, Switch, TextInput, TimeInput } from "@/components/Inputs"
import { JobTitlesMultiSelect } from "@/components/Inputs/Dropdowns"
import { FormBandSection } from "@/features"
import { Routes } from "@/lib"

import { RotationOrderInput } from "./RotationOrderInput"
import { ON_CALL_PHONE_MODE, type OnCallSettingsPanel, type OnCallSettingValues } from "./settingsPanel"
import { toPayload } from "./toPayload"

type OnCallSettingsFormData = {
	on_call: OnCallSettingValues & { employee_ids?: string[] }
}

interface OnCallSettingsFormProps {
	settings: OnCallSettingValues
	panel: OnCallSettingsPanel
}

function stringIds(value: unknown): string[] {
	if(!Array.isArray(value)) return []
	return value.filter((entry): entry is string => typeof entry === "string")
}

export function OnCallSettingsForm({ settings, panel }: OnCallSettingsFormProps) {
	const { t } = useTranslation()
	const [phoneMode, setPhoneMode] = useState(settings.on_call_phone_mode)
	const [autoAddMembers, setAutoAddMembers] = useState(settings.on_call_auto_add_members)

	return (
		<Form<OnCallSettingsFormData>
			action={ Routes.settingsOnCall() }
			method="patch"
			initialData={ {
				on_call: {
					on_call_enabled: settings.on_call_enabled,
					on_call_label: settings.on_call_label,
					on_call_job_title_ids: settings.on_call_job_title_ids,
					on_call_rotation_starts_on: settings.on_call_rotation_starts_on,
					on_call_duration_days: settings.on_call_duration_days,
					on_call_handoff_time: settings.on_call_handoff_time,
					on_call_phone_mode: settings.on_call_phone_mode,
					on_call_shared_phone: settings.on_call_shared_phone,
					on_call_auto_add_members: settings.on_call_auto_add_members,
					on_call_requirement_ids: settings.on_call_requirement_ids,
					employee_ids: panel.members.map(member => member.employee_id),
				},
			} }
			transform={ (data) => {
				const payload = toPayload(data.on_call ?? settings)
				return {
					on_call: {
						...payload,
						on_call_job_title_ids: payload.on_call_job_title_ids ?? [],
						on_call_requirement_ids: payload.on_call_requirement_ids ?? [],
						employee_ids: stringIds(payload.employee_ids),
					},
				}
			} }
		>
			<FormBandSection
				title={ t("views.on_call.settings.sections.name.title") }
				description={ t("views.on_call.settings.sections.name.description") }
			>
				<Grid>
					<Grid.Col span={ { xs: 12, sm: 8 } }>
						<TextInput
							name="on_call.on_call_label"
							label={ t("views.on_call.settings.label") }
							placeholder={ t("views.on_call.settings.label_placeholder") }
						/>
					</Grid.Col>
				</Grid>
			</FormBandSection>

			<FormBandSection
				divided
				title={ t("views.on_call.settings.sections.schedule.title") }
				description={ t("views.on_call.settings.sections.schedule.description") }
			>
				<Grid>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<DateInput
							name="on_call.on_call_rotation_starts_on"
							label={ t("views.on_call.settings.rotation_starts_on") }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<NumberInput
							name="on_call.on_call_duration_days"
							label={ t("views.on_call.settings.duration_days") }
							min={ 1 }
							max={ 365 }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
						<TimeInput
							name="on_call.on_call_handoff_time"
							label={ t("views.on_call.settings.handoff_time") }
							required
						/>
					</Grid.Col>
				</Grid>
			</FormBandSection>

			<FormBandSection
				divided
				title={ t("views.on_call.settings.sections.phone.title") }
				description={ t("views.on_call.settings.sections.phone.description") }
			>
				<Grid>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<Select
							name="on_call.on_call_phone_mode"
							label={ t("views.on_call.settings.phone_mode.label") }
							options={ [
								{ value: ON_CALL_PHONE_MODE.shared, label: t("views.on_call.settings.phone_mode.shared") },
								{ value: ON_CALL_PHONE_MODE.employee, label: t("views.on_call.settings.phone_mode.employee") },
							] }
							onChange={ (nextValue) => setPhoneMode(nextValue ?? ON_CALL_PHONE_MODE.shared) }
							required
						/>
					</Grid.Col>
					{ phoneMode === ON_CALL_PHONE_MODE.shared && (
						<Grid.Col span={ { xs: 12, sm: 6 } }>
							<TextInput
								name="on_call.on_call_shared_phone"
								label={ t("views.on_call.settings.shared_phone") }
								required
							/>
						</Grid.Col>
					) }
				</Grid>
			</FormBandSection>

			<FormBandSection
				divided
				title={ t("views.on_call.settings.sections.eligibility.title") }
				description={ t("views.on_call.settings.sections.eligibility.description") }
			>
				<Stack gap="md">
					<Grid>
						<Grid.Col span={ { xs: 12, sm: 8 } }>
							<JobTitlesMultiSelect
								name="on_call.on_call_job_title_ids"
								label={ t("views.on_call.settings.job_titles") }
							/>
						</Grid.Col>
					</Grid>
					<Switch
						name="on_call.on_call_auto_add_members"
						label={ t("views.on_call.settings.auto_add.label") }
						description={ t("views.on_call.settings.auto_add.description") }
						onChange={ (event) => setAutoAddMembers(event.currentTarget.checked) }
					/>
					{ autoAddMembers && (
						<MultiSelect
							name="on_call.on_call_requirement_ids"
							label={ t("views.on_call.settings.auto_add.requirements") }
							description={ t("views.on_call.settings.auto_add.requirements_hint") }
							options={ panel.requirements.map(requirement => ({ value: requirement.id, label: requirement.name })) }
							searchable
							clearable
						/>
					) }
				</Stack>
			</FormBandSection>

			<FormBandSection
				divided
				title={ t("views.on_call.settings.sections.rotation.title") }
				description={ t("views.on_call.settings.sections.rotation.description") }
			>
				<RotationOrderInput members={ panel.members } eligibleEmployees={ panel.eligible_employees } />
			</FormBandSection>

			<Group justify="flex-end" align="center" mt="lg">
				<Text size="sm" c="dimmed">{ t("views.on_call.settings.save_hint") }</Text>
				<Box w={ { base: "100%", sm: 280 } }>
					<Submit>{ t("views.on_call.settings.save") }</Submit>
				</Box>
			</Group>
		</Form>
	)
}
