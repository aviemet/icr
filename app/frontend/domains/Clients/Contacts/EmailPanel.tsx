import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form } from "@/components/Form"
import { EmailFormatter } from "@/components/Formatters"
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
import { EmailFields } from "./EmailFields"
import { NestedContactIds } from "./NestedContactIds"

interface EmailPanelProps {
	client: Schema.ClientsShow
}

export function EmailPanel({ client }: EmailPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const emails = client.person.contact?.emails ?? []
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.clients.show.contacts.emails") }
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
						label={ t("views.clients.show.contacts.add_email") }
						appearance="icon"
					>
						<Form
							action={ Routes.client(client.slug) }
							method="put"
							initialData={ contactUpdateData(client, "emails", [
								{ name: "", email: "", notes: "", category_id: "" },
							]) }
						>
							<NestedContactIds client={ client } />
							<EmailFields submitLabel={ t("views.clients.show.contacts.add_email") } />
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ emails.map(email => (
				<RecordRow
					key={ email.id }
					title={ (
						<>
							<span className={ classes.entryLabel }>{ email.name }</span>
							<span className={ classes.entryValue }>
								<EmailFormatter>{ email.email }</EmailFormatter>
							</span>
						</>
					) }
					meta={ email.category ? <span>{ email.category.name }</span> : undefined }
					actions={ canUpdate && managing
						? (
							<Group gap="xs">
								<CollectionAddModal
									canUpdate={ canUpdate }
									label={ t("views.clients.show.contacts.edit_email") }
								>
									<Form
										action={ Routes.client(client.slug) }
										method="put"
										initialData={ contactUpdateData(client, "emails", [{
											id: email.id,
											name: email.name ?? "",
											email: email.email,
											notes: email.notes ?? "",
											category_id: email.category_id ?? email.category?.id ?? "",
										}]) }
									>
										<NestedContactIds client={ client } />
										<HiddenInput
											name="client.person.contact.emails[0].id"
											defaultValue={ email.id }
										/>
										<EmailFields submitLabel={ t("views.clients.show.contacts.save_email") } />
									</Form>
								</CollectionAddModal>
								<DeleteButton
									label={ email.email }
									onDelete={ () => destroyContactRecord(client, "emails", email.id) }
								/>
							</Group>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
