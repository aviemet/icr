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
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import { SupportContactFields } from "./SupportContactFields"

interface SupportNetworkPanelProps {
	client: Schema.ClientsShow
}

export function SupportNetworkPanel({ client }: SupportNetworkPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const supportContacts = client.support_contacts
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.clients.show.contacts.support_network") }
			emptyLabel={ t("views.clients.show.contacts.empty_support") }
			actions={ (
				<CollectionManageToggle
					canManage={ canUpdate }
					managing={ managing }
					onManagingChange={ setManaging }
					manageLabel={ t("views.clients.show.contacts.manage") }
					doneLabel={ t("views.clients.show.contacts.done") }
				>
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.contacts.add_support_contact") }
						appearance="icon"
					>
						<Form
							action={ Routes.clientSupportContacts(client.slug) }
							method="post"
							initialData={ {
								support_contact: {
									relationship: "emergency",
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
								submitLabel={ t("views.clients.show.contacts.add_support_contact_submit") }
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
						? `${supportContact.name} (${t("views.clients.show.contacts.emergency")})`
						: supportContact.name }
					meta={ (
						<>
							<span>
								{ t("views.clients.show.contacts.priority_meta", {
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
									label={ t("views.clients.show.contacts.edit_support_contact") }
								>
									<Form
										action={ Routes.clientSupportContact(client.slug, supportContact.id) }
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
											submitLabel={ t("views.clients.show.contacts.save_support_contact") }
										/>
									</Form>
								</CollectionAddModal>
								<DeleteButton
									href={ Routes.clientSupportContact(client.slug, supportContact.id) }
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
