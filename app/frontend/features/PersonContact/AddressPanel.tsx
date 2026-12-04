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
} from "@/features/RecordShow"
import { useRecordCanUpdate } from "@/lib/hooks"

import { AddressFields } from "./AddressFields"
import * as classes from "./Contacts.css"
import { contactFieldName, contactUpdateData, destroyContactRecord, type PersonContactTarget } from "./contactUpdate"
import { NestedContactIds } from "./NestedContactIds"

interface AddressPanelProps {
	target: PersonContactTarget
}

export function AddressPanel({ target }: AddressPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.common.person_contact.addresses") }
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
						label={ t("views.common.person_contact.add_address") }
						appearance="icon"
					>
						<Form
							action={ target.updatePath }
							method="put"
							initialData={ contactUpdateData(target, "addresses", [{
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
							<NestedContactIds target={ target } />
							<AddressFields root={ target.root } submitLabel={ t("views.common.person_contact.add_address") } />
						</Form>
					</CollectionAddModal>
				</CollectionManageToggle>
			) }
		>
			{ target.addresses.map(address => (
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
									label={ t("views.common.person_contact.edit_address") }
								>
									<Form
										action={ target.updatePath }
										method="put"
										initialData={ contactUpdateData(target, "addresses", [{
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
										<NestedContactIds target={ target } />
										<HiddenInput
											name={ contactFieldName(target.root, "addresses", "id") }
											defaultValue={ address.id }
										/>
										<AddressFields root={ target.root } submitLabel={ t("views.common.person_contact.save_address") } />
									</Form>
								</CollectionAddModal>
								<DeleteButton
									label={ address.address }
									onDelete={ () => destroyContactRecord(target, "addresses", address.id) }
								/>
							</Group>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
