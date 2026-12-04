import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form } from "@/components/Form"
import { PhoneFormatter } from "@/components/Formatters"
import { HiddenInput } from "@/components/Inputs"
import {
	CollectionAddModal,
	CollectionManageToggle,
	CollectionPanel,
	RecordRow,
} from "@/features/RecordShow"
import { useRecordCanUpdate } from "@/lib/hooks"

import { SupportContactFields } from "./SupportContactFields"

export interface SupportContactRecord {
	id: string
	name: string
	relationship: string
	priority: number
	is_emergency: boolean
	notes?: string
	person: Schema.PeopleShow
}

interface SupportNetworkPanelProps {
	supportContacts: SupportContactRecord[]
	relationshipValues: readonly string[]
	createPath: string
	contactPath: (id: string) => string
}

export function SupportNetworkPanel({
	supportContacts,
	relationshipValues,
	createPath,
	contactPath,
}: SupportNetworkPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [managing, setManaging] = useState(false)
	const relationshipOptions = relationshipValues.map(value => ({
		value,
		label: t(`views.common.person_contact.relationships.${value}`),
	}))

	return (
		<CollectionPanel
			title={ t("views.common.person_contact.support_network") }
			emptyLabel={ t("views.common.person_contact.empty_support") }
			actions={ (
				<CollectionManageToggle
					canManage={ canUpdate }
					managing={ managing }
					onManagingChange={ setManaging }
					manageLabel={ t("views.common.person_contact.manage") }
					doneLabel={ t("views.common.person_contact.done") }
				>
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.common.person_contact.add_support_contact") }
						appearance="icon"
					>
						<Form
							action={ createPath }
							method="post"
							initialData={ {
								support_contact: {
									relationship: relationshipValues[0] ?? "emergency",
									priority: 1,
									is_emergency: true,
									notes: "",
									person: {
										first_name: "",
										last_name: "",
										contact: {
											phones: [{ number: "", name: "Mobile" }],
										},
									},
								},
							} }
						>
							<SupportContactFields
								relationshipOptions={ relationshipOptions }
								submitLabel={ t("views.common.person_contact.add_support_contact_submit") }
							/>
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ supportContacts.map(supportContact => (
				<RecordRow
					key={ supportContact.id }
					tone={ supportContact.is_emergency ? "warning" : "default" }
					title={ supportContact.is_emergency
						? `${supportContact.name} (${t("views.common.person_contact.emergency")})`
						: supportContact.name }
					meta={ (
						<>
							<span>
								{ t("views.common.person_contact.priority_meta", {
									relationship: supportContact.relationship,
									priority: supportContact.priority,
								}) }
							</span>
							{ supportContact.person?.contact?.phones?.map(phone => (
								<PhoneFormatter key={ phone.id }>{ phone.number }</PhoneFormatter>
							)) }
						</>
					) }
					actions={ canUpdate && managing
						? (
							<Group gap="xs">
								<CollectionAddModal
									canUpdate={ canUpdate }
									label={ t("views.common.person_contact.edit_support_contact") }
								>
									<Form
										action={ contactPath(supportContact.id) }
										method="put"
										initialData={ {
											support_contact: {
												relationship: supportContact.relationship,
												priority: supportContact.priority,
												is_emergency: supportContact.is_emergency,
												notes: supportContact.notes ?? "",
												person: {
													id: supportContact.person.id,
													first_name: supportContact.person.first_name,
													last_name: supportContact.person.last_name,
													contact: {
														id: supportContact.person.contact?.id,
														phones: supportContact.person.contact?.phones?.length
															? supportContact.person.contact.phones.map(phone => ({
																id: phone.id,
																number: phone.number,
																name: phone.name ?? "",
															}))
															: [{ number: "", name: "Mobile" }],
													},
												},
											},
										} }
									>
										<HiddenInput
											name="support_contact.person.id"
											defaultValue={ supportContact.person.id }
										/>
										{ supportContact.person.contact?.id && (
											<HiddenInput
												name="support_contact.person.contact.id"
												defaultValue={ supportContact.person.contact.id }
											/>
										) }
										{ supportContact.person.contact?.phones?.[0]?.id && (
											<HiddenInput
												name="support_contact.person.contact.phones[0].id"
												defaultValue={ supportContact.person.contact.phones[0].id }
											/>
										) }
										<SupportContactFields
											relationshipOptions={ relationshipOptions }
											submitLabel={ t("views.common.person_contact.save_support_contact") }
										/>
									</Form>
								</CollectionAddModal>
								<DeleteButton
									href={ contactPath(supportContact.id) }
									label={ supportContact.name }
								/>
							</Group>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
