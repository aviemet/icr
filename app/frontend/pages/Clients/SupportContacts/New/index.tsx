import { useTranslation } from "react-i18next"

import { SupportContactForm } from "@/domains/Clients/SupportContacts"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface NewSupportContactProps {
	client: Schema.ClientsOptions
	support_contact: Schema.ClientSupportContactsFormData
	relationship_values: string[]
}

const NewSupportContact = ({ client, support_contact, relationship_values }: NewSupportContactProps) => {
	const { t } = useTranslation()
	const title = t("views.clients.support_contacts.new.title")

	return (
		<RecordFormPage
			title={ title }
			description={ t("views.clients.support_contacts.new.description") }
			breadcrumbs={ [
				{ title: t("views.clients.index.title"), href: Routes.clients() },
				{ title: client.name, href: `${Routes.client(client.slug)}?tab=contacts` },
				{ title },
			] }
		>
			<SupportContactForm
				to={ Routes.clientSupportContacts(client.slug) }
				supportContact={ support_contact }
				relationshipValues={ relationship_values }
			/>
		</RecordFormPage>
	)
}

export default NewSupportContact
