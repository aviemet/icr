import { useTranslation } from "react-i18next"

import { Link } from "@/components"
import { CollectionPanel, RecordRow } from "@/features"
import { Routes } from "@/lib"

interface NaturalSupportPanelProps {
	client: Schema.ClientsShow
}

export function NaturalSupportPanel({ client }: NaturalSupportPanelProps) {
	const { t } = useTranslation()

	return (
		<CollectionPanel
			title={ t("views.clients.show.care.natural_support") }
			emptyLabel={ t("views.clients.show.care.empty_natural_support") }
		>
			{ client.support_contacts.map(supportContact => (
				<RecordRow
					key={ supportContact.id }
					tone={ supportContact.is_emergency ? "warning" : "default" }
					title={ (
						<Link href={ Routes.clientSupportContact(client.slug, supportContact.id) }>
							{ supportContact.is_emergency
								? `${supportContact.name} (${t("views.clients.show.contacts.emergency")})`
								: supportContact.name }
						</Link>
					) }
					meta={ t(`views.clients.show.contacts.relationships.${supportContact.relationship}`) }
				/>
			)) }
		</CollectionPanel>
	)
}
