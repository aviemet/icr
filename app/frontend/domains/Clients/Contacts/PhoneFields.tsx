import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { CategoriesDropdown } from "@/components/Inputs/Dropdowns"

interface PhoneFieldsProps {
	submitLabel: string
}

export function PhoneFields({ submitLabel }: PhoneFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name="client.person.contact.phones[0].name"
				label={ t("views.common.contact.label") }
				required
			/>
			<TextInput
				name="client.person.contact.phones[0].number"
				label={ t("views.common.contact.number") }
				required
			/>
			<CategoriesDropdown
				name="client.person.contact.phones[0].category_id"
				categoryType="Contact::Phone"
				label={ t("views.common.contact.category") }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}
