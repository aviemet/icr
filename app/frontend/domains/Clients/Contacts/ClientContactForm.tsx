import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { DynamicFields, Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { CategoriesDropdown } from "@/components/Inputs/Dropdowns"
import { Routes } from "@/lib"

interface ClientContactFormProps {
	client: Schema.ClientsShow
}

export function ClientContactForm({ client }: ClientContactFormProps) {
	const { t } = useTranslation()
	const contact = client.person.contact
	const phones = contact?.phones ?? []
	const emails = contact?.emails ?? []
	const addresses = contact?.addresses ?? []

	return (
		<Form
			action={ Routes.client(client.slug) }
			method="put"
			initialData={ {
				tab: "contacts",
				client: {
					person: {
						id: client.person.id,
						contact: {
							id: contact?.id,
							phones,
							emails,
							addresses,
						},
					},
				},
			} }
		>
			<Stack gap="md">
				<DynamicFields
					basePath="client.person.contact.phones"
					initialCount={ phones.length }
					label={ t("views.common.contact.phones") }
					emptyData={ { name: "", number: "", extension: "", notes: "", category_id: "" } }
				>
					{ (_index, namePrefix) => (
						<Stack gap="xs">
							<TextInput
								name={ `${namePrefix}.number` }
								label={ t("views.common.contact.number") }
							/>
							<TextInput
								name={ `${namePrefix}.name` }
								label={ t("views.common.contact.label") }
							/>
							<CategoriesDropdown
								name={ `${namePrefix}.category_id` }
								categoryType="Contact::Phone"
								label={ t("views.common.contact.category") }
							/>
						</Stack>
					) }
				</DynamicFields>

				<DynamicFields
					basePath="client.person.contact.emails"
					initialCount={ emails.length }
					label={ t("views.common.contact.emails") }
					emptyData={ { name: "", email: "", notes: "", category_id: "" } }
				>
					{ (_index, namePrefix) => (
						<Stack gap="xs">
							<TextInput
								name={ `${namePrefix}.email` }
								label={ t("views.common.contact.email") }
							/>
							<TextInput
								name={ `${namePrefix}.name` }
								label={ t("views.common.contact.label") }
							/>
							<CategoriesDropdown
								name={ `${namePrefix}.category_id` }
								categoryType="Contact::Email"
								label={ t("views.common.contact.category") }
							/>
						</Stack>
					) }
				</DynamicFields>

				<DynamicFields
					basePath="client.person.contact.addresses"
					initialCount={ addresses.length }
					label={ t("views.common.contact.addresses") }
					emptyData={ {
						name: "",
						address: "",
						address_2: "",
						city: "",
						region: "",
						postal: "",
						country: "",
						notes: "",
						category_id: "",
					} }
				>
					{ (_index, namePrefix) => (
						<Stack gap="xs">
							<TextInput
								name={ `${namePrefix}.address` }
								label={ t("views.common.contact.address") }
							/>
							<TextInput
								name={ `${namePrefix}.address_2` }
								label={ t("views.common.contact.address_2") }
							/>
							<TextInput
								name={ `${namePrefix}.city` }
								label={ t("views.common.contact.city") }
							/>
							<TextInput
								name={ `${namePrefix}.region` }
								label={ t("views.common.contact.region") }
							/>
							<TextInput
								name={ `${namePrefix}.postal` }
								label={ t("views.common.contact.postal") }
							/>
							<CategoriesDropdown
								name={ `${namePrefix}.category_id` }
								categoryType="Contact::Address"
								label={ t("views.common.contact.category") }
							/>
						</Stack>
					) }
				</DynamicFields>

				<Submit>{ t("views.clients.show.contacts.save_contact") }</Submit>
			</Stack>
		</Form>
	)
}
