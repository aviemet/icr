import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput } from "@/components/Inputs"
import { type HTTPVerb } from "@/lib"

type TVendorFormData = {
	vendor: Schema.VendorsFormData
}

export interface VendorFormProps {
	to: string
	method?: HTTPVerb
	vendor: Schema.VendorsFormData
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
					<TextInput name="vendor.name" label={ t("views.vendors.form.name") } />
				</Grid.Col>
				<Grid.Col>
					<TextInput name="vendor.notes" label={ t("views.vendors.form.notes") } />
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
