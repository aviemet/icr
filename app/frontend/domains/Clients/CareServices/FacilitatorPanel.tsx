import { useModals } from "@mantine/modals"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Stack } from "@/components"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { Select } from "@/components/Inputs"
import {
	CollectionAddModal,
	CollectionPanel,
	RecordRow,
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import { FacilitatorChangeForm } from "./FacilitatorChangeForm"
import { type FacilitatorOption } from "./FacilitatorTransitionFields"

interface FacilitatorPanelProps {
	client: Schema.ClientsShow
	facilitatorOptions: FacilitatorOption[]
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

export function FacilitatorPanel({
	client,
	facilitatorOptions,
}: FacilitatorPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const modals = useModals()
	const currentLabel = t("views.clients.show.care.current")
	const [now] = useState(() => Date.now())

	const currentAssignment = client.clients_managers.find((assignment) => {
		if(!client.current_manager) return false
		if(assignment.manager.id !== client.current_manager.id) return false
		const startsAt = assignment.starts_at ? new Date(assignment.starts_at).getTime() : 0
		if(startsAt > now) return false
		if(!assignment.ends_at) return true
		return new Date(assignment.ends_at).getTime() >= now
	})
	const pastAssignments = client.clients_managers.filter((assignment) => {
		if(currentAssignment && assignment.id === currentAssignment.id) return false
		return Boolean(assignment.ends_at)
	})

	const openChangeModal = () => {
		if(!currentAssignment) return

		const modalId = modals.openModal({
			title: t("views.clients.show.care.change_facilitator"),
			children: (
				<FacilitatorChangeForm
					clientSlug={ client.slug }
					assignmentId={ currentAssignment.id }
					currentName={ currentAssignment.manager.person.name }
					currentManagerId={ currentAssignment.manager.id }
					facilitatorOptions={ facilitatorOptions }
					onClose={ () => modals.closeModal(modalId) }
				/>
			),
		})
	}

	return (
		<Stack gap="md">
			<CollectionPanel
				title={ t("views.clients.show.care.facilitator") }
				emptyLabel={ t("views.clients.show.care.empty_facilitator") }
				actions={ !currentAssignment
					? (
						<CollectionAddModal
							canUpdate={ canUpdate }
							label={ t("views.clients.show.care.assign_facilitator") }
						>
							<Form
								action={ Routes.clientManagers(client.slug) }
								method="post"
								initialData={ {
									clients_manager: {
										manager_id: "",
									},
								} }
							>
								<Stack gap="sm">
									<Select
										name="clients_manager.manager_id"
										label={ t("views.clients.show.care.facilitator") }
										options={ facilitatorOptions }
										searchable
										clearable={ false }
										required
									/>
									<Submit>{ t("views.clients.show.care.assign_facilitator") }</Submit>
								</Stack>
							</Form>
						</CollectionAddModal>
					)
					: undefined }
			>
				{ currentAssignment
					? (
						<RecordRow
							key={ currentAssignment.id }
							title={ currentAssignment.manager.person.name }
							meta={ (
								<span>
									{ t("views.clients.show.care.since") }
									{ " " }
									{ currentAssignment.starts_at
										? <DateTimeFormatter>{ currentAssignment.starts_at }</DateTimeFormatter>
										: "-" }
								</span>
							) }
							actions={ canUpdate
								? (
									<Button size="compact-xs" variant="light" onClick={ openChangeModal }>
										{ t("views.clients.show.care.change_facilitator") }
									</Button>
								)
								: undefined }
						/>
					)
					: null }
			</CollectionPanel>

			{ pastAssignments.length > 0 && (
				<CollectionPanel
					title={ t("views.clients.show.care.past_facilitators") }
					emptyLabel={ t("views.clients.show.care.empty_past_facilitators") }
				>
					{ pastAssignments.map((assignment) => (
						<RecordRow
							key={ assignment.id }
							title={ assignment.manager.person.name }
							meta={ dateRange(assignment.starts_at, assignment.ends_at, currentLabel) }
						/>
					)) }
				</CollectionPanel>
			) }
		</Stack>
	)
}
