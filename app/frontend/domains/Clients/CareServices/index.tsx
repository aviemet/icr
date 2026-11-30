import { useTranslation } from "react-i18next"

import { Link, Stack } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { DateInput, TextInput, Textarea } from "@/components/Inputs"
import {
	CollectionAddModal,
	CollectionPanel,
	MetricTile,
	RecordRow,
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

interface ClientCareServicesProps {
	client: Schema.ClientsShow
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

function startsAtMeta(starts: string | Date | null | undefined) {
	if(!starts) return "-"
	return <DateTimeFormatter>{ starts }</DateTimeFormatter>
}

export function ClientCareServices({ client }: ClientCareServicesProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const currentLabel = t("views.clients.show.care.current")

	return (
		<Stack gap="lg">
			{ client.household && (
				<MetricTile title={ t("views.clients.show.care.household") }>
					<Link href={ Routes.household(client.household.slug) }>{ client.household.name }</Link>
				</MetricTile>
			) }

			<CollectionPanel
				title={ t("views.clients.show.care.managers") }
				count={ client.clients_managers.length }
				emptyLabel={ t("views.clients.show.care.empty_managers") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.care.add_manager") }
					>
						<Form
							action={ Routes.clientManagers(client.slug) }
							method="post"
							initialData={ {
								clients_manager: {
									manager_id: "",
									starts_at: "",
									ends_at: "",
								},
							} }
						>
							<Stack gap="sm">
								<TextInput
									name="clients_manager.manager_id"
									label={ t("views.clients.show.care.manager_employee_id") }
									required
								/>
								<DateInput
									name="clients_manager.starts_at"
									label={ t("views.common.dates.starts") }
								/>
								<DateInput
									name="clients_manager.ends_at"
									label={ t("views.common.dates.ends") }
								/>
								<Submit>{ t("views.clients.show.care.add_manager") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ client.clients_managers.map(assignment => (
					<RecordRow
						key={ assignment.id }
						title={ assignment.manager.person.name }
						meta={ dateRange(assignment.starts_at, assignment.ends_at, currentLabel) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.clientManager(client.slug, assignment.id) }
									label={ assignment.manager.person.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.clients.show.care.attendants") }
				count={ client.clients_attendants.length }
				emptyLabel={ t("views.clients.show.care.empty_attendants") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.care.add_attendant") }
					>
						<Form
							action={ Routes.clientAttendants(client.slug) }
							method="post"
							initialData={ {
								clients_attendant: {
									attendant_id: "",
									starts_at: "",
								},
							} }
						>
							<Stack gap="sm">
								<TextInput
									name="clients_attendant.attendant_id"
									label={ t("views.clients.show.care.attendant_employee_id") }
									required
								/>
								<DateInput
									name="clients_attendant.starts_at"
									label={ t("views.common.dates.starts") }
								/>
								<Submit>{ t("views.clients.show.care.add_attendant") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ client.clients_attendants.map(assignment => (
					<RecordRow
						key={ assignment.id }
						title={ assignment.attendant.person.name }
						meta={ startsAtMeta(assignment.starts_at) }
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.clientAttendant(client.slug, assignment.id) }
									label={ assignment.attendant.person.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.clients.show.care.enrollments") }
				count={ client.enrollments.length }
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
								<TextInput
									name="enrollment.vendor_id"
									label={ t("views.clients.show.care.vendor_id") }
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
		</Stack>
	)
}
