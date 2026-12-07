import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form } from "@/components/Form"
import { EmailFormatter } from "@/components/Formatters"
import {
	CollectionAddModal,
	CollectionManageToggle,
	CollectionPanel,
	RecordRow,
} from "@/features/RecordShow"
import { useRecordCanUpdate } from "@/lib/hooks"

import * as classes from "./Contacts.css"
import { contactUpdateData, destroyContactRecord, type PersonContactTarget } from "./contactUpdate"
import { EmailFields } from "./EmailFields"

interface EmailPanelProps {
	target: PersonContactTarget
}

export function EmailPanel({ target }: EmailPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.common.person_contact.emails") }
			emptyLabel="-"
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
						label={ t("views.common.person_contact.add_email") }
						appearance="icon"
					>
						<Form
							action={ target.updatePath }
							method="put"
							initialData={ contactUpdateData(target, "emails", [
								{ name: "", email: "", notes: "", category_id: "" },
							]) }
						>
							<EmailFields root={ target.root } submitLabel={ t("views.common.person_contact.add_email") } />
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ target.emails.map(email => (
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
									label={ t("views.common.person_contact.edit_email") }
								>
									<Form
										action={ target.updatePath }
										method="put"
										initialData={ contactUpdateData(target, "emails", [{
											id: email.id,
											name: email.name ?? "",
											email: email.email,
											notes: email.notes ?? "",
											category_id: email.category_id ?? email.category?.id ?? "",
										}]) }
									>
										<EmailFields root={ target.root } submitLabel={ t("views.common.person_contact.save_email") } />
									</Form>
								</CollectionAddModal>
								<DeleteButton
									label={ email.email }
									onDelete={ () => destroyContactRecord(target, "emails", email.id) }
								/>
							</Group>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
