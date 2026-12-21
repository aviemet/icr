import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Link } from "@/components"
import { DeleteButton } from "@/components/Button"
import { PhoneFormatter } from "@/components/Formatters"
import {
	CollectionManageToggle,
	CollectionPanel,
	RecordRow,
} from "@/features/RecordShow"
import { useRecordCanUpdate } from "@/lib/hooks"

export interface SupportContactRecord {
	id: string
	name: string
	relationship: string
	priority: number
	is_emergency: boolean
	person: Schema.PeopleShow
}

interface SupportNetworkPanelProps {
	supportContacts: SupportContactRecord[]
	newPath: string
	showPath: (id: string) => string
}

export function SupportNetworkPanel({
	supportContacts,
	newPath,
	showPath,
}: SupportNetworkPanelProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const [managing, setManaging] = useState(false)

	return (
		<CollectionPanel
			title={ t("views.common.person_contact.support_network") }
			emptyLabel={ t("views.common.person_contact.empty_support") }
			actions={ (
				<CollectionManageToggle
					canManage={ canUpdate }
					managing={ managing }
					onManagingChange={ setManaging }
					manageLabel={ t("views.common.person_contact.manage") }
					doneLabel={ t("views.common.person_contact.done") }
				>
					{ canUpdate && (
						<Link as="button" href={ newPath } buttonProps={ { size: "xs", variant: "light" } }>
							{ t("views.common.person_contact.add_support_contact") }
						</Link>
					) }
				</CollectionManageToggle>
			) }
		>
			{ supportContacts.map(supportContact => (
				<RecordRow
					key={ supportContact.id }
					tone={ supportContact.is_emergency ? "warning" : "default" }
					title={ (
						<Link href={ showPath(supportContact.id) }>
							{ supportContact.is_emergency
								? `${supportContact.name} (${t("views.common.person_contact.emergency")})`
								: supportContact.name }
						</Link>
					) }
					meta={ (
						<>
							<span>
								{ t("views.common.person_contact.priority_meta", {
									relationship: t(`views.common.person_contact.relationships.${supportContact.relationship}`),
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
							<DeleteButton
								href={ showPath(supportContact.id) }
								label={ supportContact.name }
							/>
						)
						: undefined }
				/>
			)) }
		</CollectionPanel>
	)
}
