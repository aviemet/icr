import { useTranslation } from "react-i18next"

import { Link, Text } from "@/components"
import { MetricLine, MetricTile, RecordShowShell } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes, withLayout } from "@/lib"

interface ShowVendorProps {
	vendor: Schema.VendorsShow
}

const ShowVendor = ({ vendor }: ShowVendorProps) => {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()
	const title = vendor.name || t("views.vendors.show.title")

	return (
		<RecordShowShell
			title={ title }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.vendors.index.title"), href: Routes.vendors() },
				{ title },
			] }
			actions={ (
				<Link as="button" href={ Routes.editVendor(vendor.slug) } buttonProps={ { variant: "light" } }>
					{ t("views.common.actions.edit") }
				</Link>
			) }
			tabs={ [
				{
					id: "overview",
					label: t("views.vendors.show.details"),
					panel: (
						<MetricTile title={ t("views.vendors.show.details") }>
							<MetricLine label={ t("views.vendors.form.name") } value={ vendor.name } />
							<MetricLine
								label={ t("views.vendors.form.notes") }
								value={ vendor.notes ? <Text style={ { whiteSpace: "pre-wrap" } }>{ vendor.notes }</Text> : "-" }
							/>
						</MetricTile>
					),
				},
			] }
		/>
	)
}

export default withLayout(ShowVendor, "operations")
