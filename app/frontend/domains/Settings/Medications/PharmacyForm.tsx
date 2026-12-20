import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Form, Submit } from "@/components/Form"
import { TextInput, Textarea } from "@/components/Inputs"
import { Routes } from "@/lib"

interface PharmacyFormProps {
	pharmacy?: Schema.PharmaciesPersisted
}

export function PharmacyForm({ pharmacy }: PharmacyFormProps) {
	const { t } = useTranslation()

	return (
		<Form
			action={ pharmacy ? Routes.settingsPharmacy(pharmacy.id) : Routes.settingsPharmacies() }
			method={ pharmacy ? "patch" : "post" }
			initialData={ {
				pharmacy: {
					name: pharmacy?.name ?? "",
					phone: pharmacy?.phone ?? "",
					fax: pharmacy?.fax ?? "",
					address: pharmacy?.address ?? "",
					notes: pharmacy?.notes ?? "",
				},
			} }
		>
			<Grid>
				<Grid.Col span={ 12 }>
					<TextInput name="pharmacy.name" label={ t("views.medications.pharmacies.name") } required />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput name="pharmacy.phone" label={ t("views.medications.pharmacies.phone") } />
				</Grid.Col>
				<Grid.Col span={ { xs: 12, sm: 6 } }>
					<TextInput name="pharmacy.fax" label={ t("views.medications.pharmacies.fax") } />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<TextInput name="pharmacy.address" label={ t("views.medications.pharmacies.address") } />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Textarea name="pharmacy.notes" label={ t("views.medications.pharmacies.notes") } minRows={ 2 } />
				</Grid.Col>
				<Grid.Col span={ 12 }>
					<Submit>{ pharmacy ? t("views.medications.pharmacies.save") : t("views.medications.pharmacies.add") }</Submit>
				</Grid.Col>
			</Grid>
		</Form>
	)
}
