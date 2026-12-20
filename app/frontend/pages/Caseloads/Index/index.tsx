import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { CaseloadsBoard, type CaseloadsBoardProps } from "@/domains/Caseloads"
import { withLayout } from "@/lib"

function CaseloadsIndex(props: CaseloadsBoardProps) {
	const { t } = useTranslation()

	return (
		<Page width="index" title={ t("views.caseloads.title") }>
			<CaseloadsBoard { ...props } />
		</Page>
	)
}

export default withLayout(CaseloadsIndex, "operations")
