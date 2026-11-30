import { useTranslation } from "react-i18next"

import { Title, Page, Section } from "@/components"
import { VendorForm } from "@/domains/Vendors/Form"
import { Routes } from "@/lib"

interface NewVendorProps {
	vendor: Schema.VendorsFormData
}

const NewVendor = ({ ...data }: NewVendorProps) => {
	const { t } = useTranslation()
	const title = t("views.vendors.new.title")

	return (
		<Page title={ title } breadcrumbs={ [
			{ title: t("views.vendors.index.title"), href: Routes.vendors() },
			{ title: t("views.vendors.new.title") },
		] }>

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
