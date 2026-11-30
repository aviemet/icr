import { useTranslation } from "react-i18next"

import { Page } from "@/components"
import { CaseloadsBoard, type CaseloadsBoardProps } from "@/domains/Caseloads"

export default function CaseloadsIndex(props: CaseloadsBoardProps) {
	const { t } = useTranslation()

	return (
		<Page title={ t("views.caseloads.title") }>
			<CaseloadsBoard { ...props } />
		</Page>
	)
}
