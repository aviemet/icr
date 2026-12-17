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

import { ReferenceFields } from "./ReferenceFields"

interface ReferencesPanelProps {
	employeeSlug: string
	references: Schema.EmployeeReferencesPersisted[]
}

export function ReferencesPanel({ employeeSlug, references }: ReferencesPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.applicants.references.title") }
			emptyLabel={ t("views.applicants.references.empty") }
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
						label={ t("views.applicants.references.add") }
						appearance="icon"
					>
						<Form
							action={ Routes.employeeReferences(employeeSlug) }
							method="post"
							initialData={ {
								reference: {
									relationship: "",
									priority: 1,
									notes: "",
									person: {
										first_name: "",
										last_name: "",
										contact: {
											phones: [{ number: "", name: "Mobile" }],
											emails: [{ email: "", name: "Work" }],
										},
									},
								},
							} }
						>
							<ReferenceFields submitLabel={ t("views.applicants.references.add_submit") } />
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ references.map(reference => (
				<RecordRow
					key={ reference.id }
					title={ reference.name }
					meta={ (
						<>
							{ reference.relationship && <span>{ reference.relationship }</span> }
							{ reference.person.contact?.phones?.map(phone => (
								<PhoneFormatter key={ phone.id }>{ phone.number }</PhoneFormatter>
							)) }
						</>
					) }
					actions={ managing
						? (
							<Group gap="xs">
								<DeleteButton
									href={ Routes.employeeReference(employeeSlug, reference.id) }
								/>
							</Group>
						)
						: undefined
					}
				/>
			)) }
		</CollectionPanel>
	)
}
