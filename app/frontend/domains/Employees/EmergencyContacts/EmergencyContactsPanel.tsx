import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Group } from "@/components"
import { DeleteButton } from "@/components/Button"
import { Form } from "@/components/Form"
import { PhoneFormatter } from "@/components/Formatters"
import {
	CollectionAddModal,
	CollectionManageToggle,
	CollectionPanel,
	RecordRow,
} from "@/features/RecordShow"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import { EmergencyContactFields } from "./EmergencyContactFields"

interface EmergencyContactsPanelProps {
	employeeSlug: string
	emergencyContacts: Schema.EmployeeEmergencyContactsPersisted[]
}

export function EmergencyContactsPanel({
	employeeSlug,
	emergencyContacts,
}: EmergencyContactsPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.employees.show.contacts.emergency_contacts") }
			emptyLabel={ t("views.employees.show.contacts.empty_emergency_contacts") }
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
						label={ t("views.employees.show.contacts.add_emergency_contact") }
						appearance="icon"
					>
						<Form
							action={ Routes.employeeEmergencyContacts(employeeSlug) }
							method="post"
							initialData={ {
								emergency_contact: {
									relationship: "",
									priority: 1,
									notes: "",
									person: {
										first_name: "",
										last_name: "",
										contact: {
											phones: [{ number: "", name: "Mobile" }],
											emails: [{ email: "", name: "Personal" }],
										},
									},
								},
							} }
						>
							<EmergencyContactFields
								submitLabel={ t("views.employees.show.contacts.add_emergency_contact_submit") }
							/>
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ emergencyContacts.map(contact => (
				<RecordRow
					key={ contact.id }
					title={ contact.name }
					meta={ (
						<>
							{ contact.relationship && <span>{ contact.relationship }</span> }
							{ contact.person.contact?.phones?.map(phone => (
								<PhoneFormatter key={ phone.id }>{ phone.number }</PhoneFormatter>
							)) }
						</>
					) }
					actions={ managing
						? (
							<Group gap="xs">
								<DeleteButton
									href={ Routes.employeeEmergencyContact(employeeSlug, contact.id) }
								/>
							</Group>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
