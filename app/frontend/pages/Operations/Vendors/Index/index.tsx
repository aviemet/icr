import { useTranslation } from "react-i18next"

import { NewIcon } from "@/components/Icons"
import { VendorTable } from "@/domains/Vendors/Table"
import { IndexPageTemplate } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface VendorIndexProps {
	vendors: Schema.VendorsIndex[]
	pagination: Schema.Pagination
}

const VendorsIndex = ({ vendors, pagination }: VendorIndexProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = t("views.vendors.index.title")

	return (
		<IndexPageTemplate
			title={ title }
			breadcrumbs={ [operationsCrumb, { title, href: Routes.vendors() }] }
			model="vendors"
			pagination={ pagination }
			deleteRoute={ Routes.vendors() }
			dense
			actions={ [
				{ label: t("views.vendors.index.new"), href: Routes.newVendor(), icon: <NewIcon /> },
			] }
		>
			<VendorTable records={ vendors } model="vendors" />
		</IndexPageTemplate>
	)
}

export default withLayout(VendorsIndex, "operations")
