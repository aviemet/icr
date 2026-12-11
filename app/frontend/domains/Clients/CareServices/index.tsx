import { useTranslation } from "react-i18next"

import { Link, Stack } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { DateInput, Textarea } from "@/components/Inputs"
import { VendorsDropdown } from "@/components/Inputs/Dropdowns"
import {
	CollectionAddModal,
	CollectionPanel,
	MetricLine,
	RecordRow,
} from "@/features"
import { Routes } from "@/lib"
import { useFeatures, useRecordCanUpdate } from "@/lib/hooks"

import { FacilitatorPanel } from "./FacilitatorPanel"
import { type FacilitatorOption } from "./FacilitatorTransitionFields"
import { NaturalSupportPanel } from "./NaturalSupportPanel"

interface ClientCareServicesProps {
	client: Schema.ClientsShow
	facilitatorOptions?: Schema.CaseloadsFacilitator[] | FacilitatorOption[]
}

function dateRange(
	starts: string | Date | null | undefined,
	ends: string | Date | null | undefined,
	currentLabel: string,
) {
	return (
		<span>
			{ starts ? <DateTimeFormatter>{ starts }</DateTimeFormatter> : "-" }
			{ " - " }
			{ ends ? <DateTimeFormatter>{ ends }</DateTimeFormatter> : currentLabel }
		</span>
	)
}

function toFacilitatorOptions(
	options: Schema.CaseloadsFacilitator[] | FacilitatorOption[],
): FacilitatorOption[] {
	return options.map((option) => {
		if("value" in option && "label" in option) {
			return option
		}

		return {
			value: option.id,
			label: option.name,
		}
	})
}

export function ClientCareServices({
	client,
	facilitatorOptions = [],
}: ClientCareServicesProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const { enabled } = useFeatures()
	const canManageVendors = enabled("vendors")
	const currentLabel = t("views.clients.show.care.current")
	const options = toFacilitatorOptions(facilitatorOptions)

	return (
		<Stack gap="lg">
			<FacilitatorPanel
				client={ client }
				facilitatorOptions={ options }
			/>

			<NaturalSupportPanel client={ client } />

			{ canManageVendors && (
				<CollectionPanel
					title={ t("views.clients.show.care.enrollments") }
					emptyLabel={ t("views.clients.show.care.empty_enrollments") }
					actions={ (
						<CollectionAddModal
							canUpdate={ canUpdate }
							label={ t("views.clients.show.care.add_enrollment") }
						>
							<Form
								action={ Routes.clientEnrollments(client.slug) }
								method="post"
								initialData={ {
									enrollment: {
										vendor_id: "",
										starts_on: "",
										ends_on: "",
										notes: "",
									},
								} }
							>
								<Stack gap="sm">
									<VendorsDropdown
										name="enrollment.vendor_id"
										label={ t("views.clients.show.care.vendor") }
										required
									/>
									<DateInput
										name="enrollment.starts_on"
										label={ t("views.common.dates.starts") }
										required
									/>
									<DateInput
										name="enrollment.ends_on"
										label={ t("views.common.dates.ends") }
									/>
									<Textarea
										name="enrollment.notes"
										label={ t("views.common.status.notes") }
										minRows={ 2 }
									/>
									<Submit>{ t("views.clients.show.care.add_enrollment") }</Submit>
								</Stack>
							</Form>
						</CollectionAddModal>
					) }
				>
					{ client.enrollments.map(enrollment => (
						<RecordRow
							key={ enrollment.id }
							title={ enrollment.vendor.name }
							meta={ dateRange(enrollment.starts_on, enrollment.ends_on, currentLabel) }
							actions={ canUpdate
								? (
									<DeleteButton
										href={ Routes.clientEnrollment(client.slug, enrollment.id) }
										label={ enrollment.vendor.name }
									/>
								)
								: undefined }
						/>
					)) }
				</CollectionPanel>
			) }

			{ client.household && (
				<MetricLine
					label={ t("views.clients.show.care.household") }
					value={ (
						<Link href={ Routes.household(client.household.slug) }>
							{ client.household.name }
						</Link>
					) }
				/>
			) }
		</Stack>
	)
}
