import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { VendorForm } from "@/domains/Vendors/Form"
import { Routes } from "@/lib"

interface INewVendorProps {
	vendor: Schema.VendorsFormData
}

const NewVendor = ({ ...data }: INewVendorProps) => {
	const { t } = useTranslation()
	const title = t("views.vendors.new.title")

	return (
		<Page title={ title }>

			<Section>
				<Title>{ title }</Title>

				<VendorForm
					to={ Routes.vendors() }
					{ ...data }
				/>
			</Section>

		</Page>
	)
}

export default NewVendor
