import { useTranslation } from "react-i18next"

import { Button, Group, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { Routes, type HTTPVerb } from "@/lib"

import { OptionalColorField } from "./OptionalColorField"
import { ServiceTypeFlagRow } from "./ServiceTypeFlagRow"
import { ServiceTypeFlagSection } from "./ServiceTypeFlagSection"
import { ServiceTypePreviewRow } from "./ServiceTypePreviewRow"
import { ServiceTypeRemoveRow } from "./ServiceTypeRemoveRow"

export const SERVICE_TYPE_MODAL_WIDTH = 560

export type ServiceTypeFormValues = {
	name: string
	color: string
	border_left_color: string
	bar_left_color: string
	bar_right_color: string
	assignable: boolean
	billable: boolean
	counts_toward_coverage: boolean
	payable: boolean
	requires_notes: boolean
	allows_shift_notes: boolean
	tracks_mileage: boolean
}

type ServiceTypeFormData = {
	service_type: ServiceTypeFormValues
}

interface ServiceTypeFormProps {
	serviceType?: Schema.ServiceTypesIndex
	onCancel: () => void
}

function emptyServiceType(): ServiceTypeFormValues {
	return {
		name: "",
		color: "#2F6FED",
		border_left_color: "",
		bar_left_color: "",
		bar_right_color: "",
		assignable: true,
		billable: true,
		counts_toward_coverage: true,
		payable: true,
		requires_notes: false,
		allows_shift_notes: true,
		tracks_mileage: false,
	}
}

export function toFormValues(serviceType: Schema.ServiceTypesIndex): ServiceTypeFormValues {
	return {
		name: serviceType.name,
		color: serviceType.color,
		border_left_color: serviceType.border_left_color ?? "",
		bar_left_color: serviceType.bar_left_color ?? "",
		bar_right_color: serviceType.bar_right_color ?? "",
		assignable: serviceType.assignable,
		billable: serviceType.billable,
		counts_toward_coverage: serviceType.counts_toward_coverage,
		payable: serviceType.payable,
		requires_notes: serviceType.requires_notes,
		allows_shift_notes: serviceType.allows_shift_notes,
		tracks_mileage: serviceType.tracks_mileage,
	}
}

export function ServiceTypeForm({ serviceType, onCancel }: ServiceTypeFormProps) {
	const { t } = useTranslation()
	const isEdit = serviceType !== undefined
	const slug = serviceType?.slug
	const action = isEdit && slug
		? Routes.settingsServiceType(slug)
		: Routes.settingsServiceTypes()
	const method: HTTPVerb = isEdit ? "patch" : "post"

	const values = isEdit ? toFormValues(serviceType) : emptyServiceType()
	const initialData: ServiceTypeFormData = {
		service_type: values,
	}

	return (
		<Form<ServiceTypeFormData>
			action={ action }
			method={ method }
			initialData={ initialData }
			railsAttributes={ false }
		>
			<Stack>
				<TextInput
					name="service_type.name"
					label={ t("views.settings.calendar.service_types_name_label") }
					placeholder={ t("views.settings.calendar.service_types_name_placeholder") }
					defaultValue={ values.name }
					required
				/>

				<ServiceTypeFlagSection title={ t("views.settings.calendar.service_types_section_appearance") }>
					<ServiceTypePreviewRow initialColor={ values.color } />
					<OptionalColorField
						name="service_type.bar_left_color"
						label={ t("views.settings.calendar.service_types_bar_left_label") }
						description={ t("views.settings.calendar.service_types_bar_left_description") }
						initialValue={ values.bar_left_color }
					/>
					<OptionalColorField
						name="service_type.bar_right_color"
						label={ t("views.settings.calendar.service_types_bar_right_label") }
						description={ t("views.settings.calendar.service_types_bar_right_description") }
						initialValue={ values.bar_right_color }
					/>
					<OptionalColorField
						name="service_type.border_left_color"
						label={ t("views.settings.calendar.service_types_border_left_label") }
						description={ t("views.settings.calendar.service_types_border_left_description") }
						initialValue={ values.border_left_color }
					/>
				</ServiceTypeFlagSection>

				<ServiceTypeFlagSection title={ t("views.settings.calendar.service_types_section_billing") }>
					<ServiceTypeFlagRow
						name="service_type.billable"
						label={ t("views.settings.calendar.service_types_flag_billable") }
						description={ t("views.settings.calendar.service_types_flag_billable_description") }
						defaultChecked={ values.billable }
					/>
					<ServiceTypeFlagRow
						name="service_type.payable"
						label={ t("views.settings.calendar.service_types_flag_payable") }
						description={ t("views.settings.calendar.service_types_flag_payable_description") }
						defaultChecked={ values.payable }
					/>
					<ServiceTypeFlagRow
						name="service_type.assignable"
						label={ t("views.settings.calendar.service_types_flag_assignable") }
						description={ t("views.settings.calendar.service_types_flag_assignable_description") }
						defaultChecked={ values.assignable }
					/>
				</ServiceTypeFlagSection>

				<ServiceTypeFlagSection title={ t("views.settings.calendar.service_types_section_scheduling") }>
					<ServiceTypeFlagRow
						name="service_type.counts_toward_coverage"
						label={ t("views.settings.calendar.service_types_flag_counts_toward_coverage") }
						description={ t("views.settings.calendar.service_types_flag_counts_toward_coverage_description") }
						defaultChecked={ values.counts_toward_coverage }
					/>
					<ServiceTypeFlagRow
						name="service_type.requires_notes"
						label={ t("views.settings.calendar.service_types_flag_notes") }
						description={ t("views.settings.calendar.service_types_flag_notes_description") }
						defaultChecked={ values.requires_notes }
					/>
					<ServiceTypeFlagRow
						name="service_type.allows_shift_notes"
						label={ t("views.settings.calendar.service_types_flag_shift_notes") }
						description={ t("views.settings.calendar.service_types_flag_shift_notes_description") }
						defaultChecked={ values.allows_shift_notes }
					/>
					<ServiceTypeFlagRow
						name="service_type.tracks_mileage"
						label={ t("views.settings.calendar.service_types_flag_mileage") }
						description={ t("views.settings.calendar.service_types_flag_mileage_description") }
						defaultChecked={ values.tracks_mileage }
					/>
				</ServiceTypeFlagSection>

				{ isEdit && (
					<ServiceTypeFlagSection title={ t("views.settings.calendar.service_types_section_danger") }>
						<ServiceTypeRemoveRow serviceType={ serviceType } onDone={ onCancel } />
					</ServiceTypeFlagSection>
				) }

				<Group>
					<Submit>
						{ isEdit
							? t("views.settings.calendar.service_types_save_update")
							: t("views.settings.calendar.service_types_save_create") }
					</Submit>
					<Button variant="subtle" onClick={ onCancel }>
						{ t("views.settings.calendar.service_types_cancel") }
					</Button>
				</Group>
			</Stack>
		</Form>
	)
}
