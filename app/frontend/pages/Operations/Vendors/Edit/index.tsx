import { useTranslation } from "react-i18next"

import { VendorForm } from "@/domains/Vendors/Form"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface EditVendorProps {
	vendor: Schema.VendorsEdit
}

const EditVendor = ({ vendor }: EditVendorProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.vendors.edit.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				operationsCrumb,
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

export default withLayout(EditVendor, "operations")
