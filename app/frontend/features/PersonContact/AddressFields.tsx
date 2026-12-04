import { useTranslation } from "react-i18next"

import { Stack } from "@/components"
import { Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { CategoriesDropdown } from "@/components/Inputs/Dropdowns"

import { contactFieldName, type PersonContactRoot } from "./contactUpdate"

interface AddressFieldsProps {
	root: PersonContactRoot
	submitLabel: string
}

export function AddressFields({ root, submitLabel }: AddressFieldsProps) {
	const { t } = useTranslation()

	return (
		<Stack gap="sm">
			<TextInput
				name={ contactFieldName(root, "addresses", "name") }
				label={ t("views.common.contact.label") }
				required
			/>
			<TextInput
				name={ contactFieldName(root, "addresses", "address") }
				label={ t("views.common.contact.address") }
				required
			/>
			<TextInput
				name={ contactFieldName(root, "addresses", "address_2") }
				label={ t("views.common.contact.address_2") }
			/>
			<TextInput
				name={ contactFieldName(root, "addresses", "city") }
				label={ t("views.common.contact.city") }
			/>
			<TextInput
				name={ contactFieldName(root, "addresses", "region") }
				label={ t("views.common.contact.region") }
			/>
			<TextInput
				name={ contactFieldName(root, "addresses", "postal") }
				label={ t("views.common.contact.postal") }
			/>
			<CategoriesDropdown
				name={ contactFieldName(root, "addresses", "category_id") }
				categoryType="Contact::Address"
				label={ t("views.common.contact.category") }
			/>
			<Submit>{ submitLabel }</Submit>
		</Stack>
	)
}
