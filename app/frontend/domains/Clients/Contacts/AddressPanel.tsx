import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form } from "@/components/Form"
import { AddressFormatter } from "@/components/Formatters"
import { HiddenInput } from "@/components/Inputs"
import {
	CollectionAddModal,
	CollectionManageToggle,
	CollectionPanel,
	RecordRow,
} from "@/features"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import { AddressFields } from "./AddressFields"
import * as classes from "./Contacts.css"
import { contactUpdateData, destroyContactRecord } from "./contactUpdate"
import { NestedContactIds } from "./NestedContactIds"

interface AddressPanelProps {
	client: Schema.ClientsShow
}

export function AddressPanel({ client }: AddressPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const addresses = client.person.contact?.addresses ?? []
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.clients.show.contacts.addresses") }
			emptyLabel="-"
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
						label={ t("views.clients.show.contacts.add_address") }
						appearance="icon"
					>
						<Form
							action={ Routes.client(client.slug) }
							method="put"
							initialData={ contactUpdateData(client, "addresses", [{
								name: "",
								address: "",
								address_2: "",
								city: "",
								region: "",
								postal: "",
								country: "",
								notes: "",
								category_id: "",
							}]) }
						>
							<NestedContactIds client={ client } />
							<AddressFields submitLabel={ t("views.clients.show.contacts.add_address") } />
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ addresses.map(address => (
				<RecordRow
					key={ address.id }
					title={ (
						<>
							<span className={ classes.entryLabel }>{ address.name }</span>
							<span className={ classes.entryValue }>
								<AddressFormatter address={ address } />
							</span>
						</>
					) }
					meta={ address.category ? <span>{ address.category.name }</span> : undefined }
					actions={ canUpdate && managing
						? (
							<Group gap="xs">
								<CollectionAddModal
									canUpdate={ canUpdate }
									label={ t("views.clients.show.contacts.edit_address") }
								>
									<Form
										action={ Routes.client(client.slug) }
										method="put"
										initialData={ contactUpdateData(client, "addresses", [{
											id: address.id,
											name: address.name ?? "",
											address: address.address,
											address_2: address.address_2 ?? "",
											city: address.city ?? "",
											region: address.region ?? "",
											postal: address.postal ?? "",
											country: address.country ?? "",
											notes: address.notes ?? "",
											category_id: address.category_id ?? address.category?.id ?? "",
										}]) }
									>
										<NestedContactIds client={ client } />
										<HiddenInput
											name="client.person.contact.addresses[0].id"
											defaultValue={ address.id }
										/>
										<AddressFields submitLabel={ t("views.clients.show.contacts.save_address") } />
									</Form>
								</CollectionAddModal>
								<DeleteButton
									label={ address.address }
									onDelete={ () => destroyContactRecord(client, "addresses", address.id) }
								/>
							</Group>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
