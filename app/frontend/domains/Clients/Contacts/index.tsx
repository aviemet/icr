import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form, Submit } from "@/components/Form"
import { AddressFormatter, EmailFormatter, PhoneFormatter } from "@/components/Formatters"
import { Checkbox, NumberInput, Select, TextInput, Textarea } from "@/components/Inputs"
import {
	CollectionAddModal,
	CollectionPanel,
	RecordRow,
	ShowEditToggle,
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import { ClientContactForm } from "./ClientContactForm"

interface ClientContactsProps {
	client: Schema.ClientsShow
}

export function ClientContacts({ client }: ClientContactsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const contact = client.person.contact
	const phones = contact?.phones ?? []
	const emails = contact?.emails ?? []
	const addresses = contact?.addresses ?? []

	const relationshipOptions = [
		{ value: "emergency", label: t("views.clients.show.contacts.relationships.emergency") },
		{ value: "family", label: t("views.clients.show.contacts.relationships.family") },
		{ value: "guardian", label: t("views.clients.show.contacts.relationships.guardian") },
		{ value: "conservator", label: t("views.clients.show.contacts.relationships.conservator") },
		{ value: "authorized_rep", label: t("views.clients.show.contacts.relationships.authorized_rep") },
		{ value: "other", label: t("views.clients.show.contacts.relationships.other") },
	]

	return (
		<Stack gap="lg">
			<ShowEditToggle
				title={ t("views.clients.show.contacts.client_contact") }
				canUpdate={ canUpdate }
			>
				{ ({ editing }) => editing
					? <ClientContactForm client={ client } />
					: (
						<Stack gap="md">
							<CollectionPanel
								title={ t("views.clients.show.contacts.phones") }
								count={ phones.length }
								emptyLabel="-"
							>
								{ phones.map(phone => (
									<RecordRow
										key={ phone.id }
										title={ <PhoneFormatter>{ phone.number }</PhoneFormatter> }
										meta={ (
											<>
												{ phone.name && <span>{ phone.name }</span> }
												{ phone.category && <span>{ phone.category.name }</span> }
											</>
										) }
									/>
								)) }
							</CollectionPanel>

							<CollectionPanel
								title={ t("views.clients.show.contacts.emails") }
								count={ emails.length }
								emptyLabel="-"
							>
								{ emails.map(email => (
									<RecordRow
										key={ email.id }
										title={ <EmailFormatter>{ email.email }</EmailFormatter> }
										meta={ (
											<>
												{ email.name && <span>{ email.name }</span> }
												{ email.category && <span>{ email.category.name }</span> }
											</>
										) }
									/>
								)) }
							</CollectionPanel>

							<CollectionPanel
								title={ t("views.clients.show.contacts.addresses") }
								count={ addresses.length }
								emptyLabel="-"
							>
								{ addresses.map(address => (
									<RecordRow
										key={ address.id }
										title={ <AddressFormatter address={ address } /> }
									/>
								)) }
							</CollectionPanel>
						</Stack>
					) }
			</ShowEditToggle>

			<CollectionPanel
				title={ t("views.clients.show.contacts.support_network") }
				count={ client.support_contacts.length }
				emptyLabel={ t("views.clients.show.contacts.empty_support") }
				actions={ (
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.contacts.add_support_contact") }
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
											phones: [{ number: "", name: "" }],
										},
									},
								},
							} }
						>
							<Stack gap="sm">
								<TextInput
									name="support_contact.person.first_name"
									label={ t("views.common.person.first_name") }
									required
								/>
								<TextInput
									name="support_contact.person.last_name"
									label={ t("views.common.person.last_name") }
									required
								/>
								<Select
									name="support_contact.relationship"
									label={ t("views.clients.show.contacts.relationship") }
									options={ relationshipOptions }
								/>
								<NumberInput
									name="support_contact.priority"
									label={ t("views.clients.show.contacts.priority") }
									min={ 1 }
								/>
								<Checkbox
									name="support_contact.is_emergency"
									label={ t("views.clients.show.contacts.emergency_contact") }
								/>
								<TextInput
									name="support_contact.person.contact.phones[0].number"
									label={ t("views.clients.show.contacts.phone") }
								/>
								<Textarea
									name="support_contact.notes"
									label={ t("views.clients.show.contacts.notes") }
									minRows={ 2 }
								/>
								<Submit>{ t("views.clients.show.contacts.add_support_contact_submit") }</Submit>
							</Stack>
						</Form>
					</CollectionAddModal>
				) }
			>
				{ client.support_contacts.map(supportContact => (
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
						actions={ canUpdate
							? (
								<DeleteButton
									href={ Routes.clientSupportContact(client.slug, supportContact.id) }
									label={ supportContact.name }
								/>
							)
							: undefined }
					/>
				)) }
			</CollectionPanel>
		</Stack>
	)
}
