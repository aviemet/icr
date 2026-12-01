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

import * as classes from "./Contacts.css"
import { contactUpdateData, destroyContactRecord } from "./contactUpdate"
import { NestedContactIds } from "./NestedContactIds"
import { PhoneFields } from "./PhoneFields"

interface PhonePanelProps {
	client: Schema.ClientsShow
}

export function PhonePanel({ client }: PhonePanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const phones = client.person.contact?.phones ?? []
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.clients.show.contacts.phones") }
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
						label={ t("views.clients.show.contacts.add_phone") }
						appearance="icon"
					>
						<Form
							action={ Routes.client(client.slug) }
							method="put"
							initialData={ contactUpdateData(client, "phones", [
								{ name: "", number: "", extension: "", notes: "", category_id: "" },
							]) }
						>
							<NestedContactIds client={ client } />
							<PhoneFields submitLabel={ t("views.clients.show.contacts.add_phone") } />
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ phones.map(phone => (
				<RecordRow
					key={ phone.id }
					title={ (
						<>
							<span className={ classes.entryLabel }>{ phone.name }</span>
							<span className={ classes.entryValue }>
								<PhoneFormatter>{ phone.number }</PhoneFormatter>
							</span>
						</>
					) }
					meta={ phone.category ? <span>{ phone.category.name }</span> : undefined }
					actions={ canUpdate && managing
						? (
							<Group gap="xs">
								<CollectionAddModal
									canUpdate={ canUpdate }
									label={ t("views.clients.show.contacts.edit_phone") }
								>
									<Form
										action={ Routes.client(client.slug) }
										method="put"
										initialData={ contactUpdateData(client, "phones", [{
											id: phone.id,
											name: phone.name ?? "",
											number: phone.number,
											extension: phone.extension ?? "",
											notes: "",
											category_id: phone.category?.id ?? "",
										}]) }
									>
										<NestedContactIds client={ client } />
										<HiddenInput
											name="client.person.contact.phones[0].id"
											defaultValue={ phone.id }
										/>
										<PhoneFields submitLabel={ t("views.clients.show.contacts.save_phone") } />
									</Form>
								</CollectionAddModal>
								<DeleteButton
									label={ phone.number }
									onDelete={ () => destroyContactRecord(client, "phones", phone.id) }
								/>
							</Group>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
