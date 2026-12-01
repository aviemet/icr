import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { CategoriesDropdown } from "@/components/Inputs/Dropdowns"

interface AddressFieldsProps {
	submitLabel: string
}

export function AddressFields({ submitLabel }: AddressFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name="client.person.contact.addresses[0].name"
				label={ t("views.common.contact.label") }
				required
			/>
			<TextInput
				name="client.person.contact.addresses[0].address"
				label={ t("views.common.contact.address") }
				required
			/>
			<TextInput
				name="client.person.contact.addresses[0].address_2"
				label={ t("views.common.contact.address_2") }
			/>
			<TextInput
				name="client.person.contact.addresses[0].city"
				label={ t("views.common.contact.city") }
			/>
			<TextInput
				name="client.person.contact.addresses[0].region"
				label={ t("views.common.contact.region") }
			/>
			<TextInput
				name="client.person.contact.addresses[0].postal"
				label={ t("views.common.contact.postal") }
			/>
			<CategoriesDropdown
				name="client.person.contact.addresses[0].category_id"
				categoryType="Contact::Address"
				label={ t("views.common.contact.category") }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}
