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

import * as classes from "./Contacts.css"
import { contactFieldName, contactUpdateData, destroyContactRecord, type PersonContactTarget } from "./contactUpdate"
import { NestedContactIds } from "./NestedContactIds"
import { PhoneFields } from "./PhoneFields"

interface PhonePanelProps {
	target: PersonContactTarget
}

export function PhonePanel({ target }: PhonePanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.common.person_contact.phones") }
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
						label={ t("views.common.person_contact.add_phone") }
						appearance="icon"
					>
						<Form
							action={ target.updatePath }
							method="put"
							initialData={ contactUpdateData(target, "phones", [
								{ name: "", number: "", extension: "", notes: "", category_id: "" },
							]) }
						>
							<NestedContactIds target={ target } />
							<PhoneFields root={ target.root } submitLabel={ t("views.common.person_contact.add_phone") } />
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ target.phones.map(phone => (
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
									label={ t("views.common.person_contact.edit_phone") }
								>
									<Form
										action={ target.updatePath }
										method="put"
										initialData={ contactUpdateData(target, "phones", [{
											id: phone.id,
											name: phone.name ?? "",
											number: phone.number,
											extension: phone.extension ?? "",
											notes: phone.notes ?? "",
											category_id: phone.category?.id ?? "",
										}]) }
									>
										<NestedContactIds target={ target } />
										<HiddenInput
											name={ contactFieldName(target.root, "phones", "id") }
											defaultValue={ phone.id }
										/>
										<PhoneFields root={ target.root } submitLabel={ t("views.common.person_contact.save_phone") } />
									</Form>
								</CollectionAddModal>
								<DeleteButton
									label={ phone.number }
									onDelete={ () => destroyContactRecord(target, "phones", phone.id) }
								/>
							</Group>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
