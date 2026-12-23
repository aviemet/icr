import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { Overview, type OperationsOverviewProps } from "@/domains/Operations/Overview"
import { withLayout } from "@/lib"

function OperationsShow(props: OperationsOverviewProps) {
	const { t } = useTranslation()

	return (
		<Page width="index" title={ t("views.operations.overview.title") }>
			<Overview { ...props } />
		</Page>
	)
}

export default withLayout(OperationsShow, "operations")
