import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { Overview, type OperationsOverviewProps } from "@/domains/Operations/Overview"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { withLayout } from "@/lib"

function OperationsShow(props: OperationsOverviewProps) {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()

	return (
		<Page width="index" title={ t("views.operations.overview.title") } breadcrumbs={ [operationsCrumb] }>
			<Overview { ...props } />
		</Page>
	)
}

export default withLayout(OperationsShow, "operations")
