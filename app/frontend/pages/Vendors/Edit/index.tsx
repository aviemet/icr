import { useTranslation } from "react-i18next"

import { VendorForm } from "@/domains/Vendors/Form"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

interface EditVendorProps {
	vendor: Schema.VendorsEdit
}

const EditVendor = ({ vendor }: EditVendorProps) => {
	const { t } = useTranslation()
	const title = t("views.vendors.edit.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				{ title: t("views.vendors.index.title"), href: Routes.vendors() },
				{ title, href: Routes.vendor(vendor.slug) },
				{ title },
			] }
		>
			<VendorForm
				method="put"
				to={ Routes.vendor(vendor.slug) }
				vendor={ vendor }
			/>
		</RecordFormPage>
	)
}

export default EditVendor
