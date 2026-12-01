import { useTranslation } from "react-i18next"

import { CollectionPanel, RecordRow } from "@/features"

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
					title={ supportContact.is_emergency
						? `${supportContact.name} (${t("views.clients.show.contacts.emergency")})`
						: supportContact.name }
					meta={ t(`views.clients.show.contacts.relationships.${supportContact.relationship}`) }
				/>
			)) }
		</CollectionPanel>
	)
}
