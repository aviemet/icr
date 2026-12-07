import { router } from "@inertiajs/react"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Group, Link, Stack } from "@/components"
import { DeleteButton, ScheduleButton } from "@/components/Button"
import { Form, Submit } from "@/components/Form"
import { DateTimeFormatter } from "@/components/Formatters"
import { DateInput, Select } from "@/components/Inputs"
import {
	CollectionAddModal,
	CollectionManageToggle,
	CollectionPanel,
	RecordRow,
} from "@/features"
import { Routes } from "@/lib"
import { datetime } from "@/lib/formatters"
import { useRecordCanUpdate } from "@/lib/hooks"

import { MembershipEditModal } from "./MembershipEditModal"

interface HouseholdClientsProps {
	household: Schema.HouseholdsShow
	availableClients?: Schema.ClientsOptions[]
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

export function HouseholdClients({
	household,
	availableClients = [],
}: HouseholdClientsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [managing, setManaging] = useState(false)
	const currentMemberships = household.current_memberships
	const pastMemberships = household.past_memberships
	const showManageControl = canUpdate && currentMemberships.length > 0
	const clientOptions = availableClients.map(client => ({
		label: client.name,
		value: client.id,
	}))

	return (
		<Stack gap="lg">
			<CollectionPanel
				title={ t("views.households.show.clients.current") }
				count={ currentMemberships.length }
				emptyLabel={ t("views.households.show.clients.empty_current") }
				actions={ (
					<CollectionManageToggle
						canManage={ showManageControl }
						managing={ managing }
						onManagingChange={ setManaging }
						manageLabel={ t("views.households.show.clients.manage") }
						doneLabel={ t("views.households.show.clients.done") }
					>
						<CollectionAddModal
							canUpdate={ canUpdate }
							label={ t("views.households.show.clients.add") }
						>
							<Form
								action={ Routes.householdMemberships(household.slug) }
								method="post"
								initialData={ {
									households_client: {
										client_id: "",
										starts_at: "",
									},
								} }
							>
								<Stack gap="sm">
									<Select
										name="households_client.client_id"
										label={ t("views.households.show.clients.client") }
										options={ clientOptions }
										searchable
										required
									/>
									<DateInput
										name="households_client.starts_at"
										label={ t("views.households.show.clients.starts") }
									/>
									<Submit>{ t("views.households.show.clients.add") }</Submit>
								</Stack>
							</Form>
						</CollectionAddModal>
					</CollectionManageToggle>
				) }
			>
				{ currentMemberships.map(membership => (
					<RecordRow
						key={ membership.id }
						title={ (
							<Link href={ Routes.client(membership.client.slug) }>
								{ membership.client.full_name }
							</Link>
						) }
						meta={ dateRange(membership.starts_at, membership.ends_at, t("views.households.show.clients.current_membership")) }
						actions={ (
							<Group wrap="nowrap" gap="xs">
								{ managing && canUpdate
									? (
										<>
											<MembershipEditModal
												householdSlug={ household.slug }
												membership={ membership }
											/>
											<DeleteButton
												label={ membership.client.full_name }
												onDelete={ () => {
													router.put(
														Routes.householdMembership(household.slug, membership.id),
														{ households_client: { ends_at: datetime.dateUrl(new Date()) } },
													)
												} }
											/>
										</>
									)
									: (
										<ScheduleButton href={ Routes.scheduleHousehold(household.slug, { client: membership.client.slug }) } />
									) }
							</Group>
						) }
					/>
				)) }
			</CollectionPanel>

			<CollectionPanel
				title={ t("views.households.show.clients.former") }
				count={ pastMemberships.length }
				emptyLabel={ t("views.households.show.clients.empty_former") }
			>
				{ pastMemberships.map(membership => (
					<RecordRow
						key={ membership.id }
						title={ (
							<Link href={ Routes.client(membership.client.slug) }>
								{ membership.client.full_name }
							</Link>
						) }
						meta={ dateRange(membership.starts_at, membership.ends_at, t("views.households.show.clients.current_membership")) }
					/>
				)) }
			</CollectionPanel>
		</Stack>
	)
}
