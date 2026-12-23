import { useTranslation } from "react-i18next"

import { VendorForm } from "@/domains/Vendors/Form"
import { RecordFormPage } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface INewVendorProps {
	vendor: Schema.VendorsFormData
}

const NewVendor = ({ ...data }: INewVendorProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.vendors.new.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.vendors.index.title"), href: Routes.vendors() },
				{ title },
			] }
		>
			<VendorForm
				to={ Routes.vendors() }
				{ ...data }
			/>
		</RecordFormPage>
	)
}

export default withLayout(NewVendor, "operations")
