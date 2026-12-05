import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput, Textarea } from "@/components/Inputs"
import { CategoriesDropdown } from "@/components/Inputs/Dropdowns"
import { type HTTPVerb } from "@/lib"

type VendorFormRecord = Schema.VendorsFormData | Schema.VendorsEdit

type TVendorFormData = {
	vendor: VendorFormRecord
}

export interface VendorFormProps {
	to: string
	method?: HTTPVerb
	vendor: VendorFormRecord
}

export function VendorForm({ method = "post", to, vendor, ...props }: VendorFormProps) {
	const { t } = useTranslation()

	return (
		<Form<TVendorFormData>
			action={ to }
			initialData={ { vendor } }
			method={ method }
			{ ...props }
		>
			<Grid>
				<Grid.Col>
					<TextInput name="vendor.name" label={ t("views.vendors.form.name") } required />
				</Grid.Col>
				<Grid.Col>
					<CategoriesDropdown
						name="vendor.category_id"
						categoryType="Vendor"
						label={ t("views.vendors.form.category") }
						required
					/>
				</Grid.Col>
				<Grid.Col>
					<Textarea name="vendor.notes" label={ t("views.vendors.form.notes") } minRows={ 3 } />
				</Grid.Col>

				<Grid.Col>
					<Submit>
						{ vendor.id
							? t("views.vendors.form.update")
							: t("views.vendors.form.create") }
					</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
