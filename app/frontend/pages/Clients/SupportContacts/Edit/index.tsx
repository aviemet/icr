import { useTranslation } from "react-i18next"

import { SupportContactForm } from "@/domains/Clients/SupportContacts"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface EditSupportContactProps {
	client: Schema.ClientsOptions
	support_contact: Schema.ClientSupportContactsPersisted
	relationship_values: string[]
}

const EditSupportContact = ({ client, support_contact, relationship_values }: EditSupportContactProps) => {
	const { t } = useTranslation()
	const name = support_contact.person.name || support_contact.name
	const showPath = Routes.clientSupportContact(client.slug, support_contact.id)

	return (
		<RecordFormPage
			title={ t("views.clients.support_contacts.edit.title", { name }) }
			description={ t("views.clients.support_contacts.edit.description") }
			breadcrumbs={ [
				{ title: t("views.clients.index.title"), href: Routes.clients() },
				{ title: client.name, href: `${Routes.client(client.slug)}?tab=contacts` },
				{ title: name, href: showPath },
				{ title: t("views.clients.support_contacts.show.edit") },
			] }
		>
			<SupportContactForm
				method="put"
				to={ showPath }
				supportContact={ support_contact }
				relationshipValues={ relationship_values }
			/>
		</RecordFormPage>
	)
}

export default EditSupportContact
