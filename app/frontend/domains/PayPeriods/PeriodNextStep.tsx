import { useTranslation } from "react-i18next"

import { Group, Link } from "@/components"
import { Routes } from "@/lib"

type FinalizeBlockedReason =
	| "already_finalized"
	| "before_period_end"
	| "pending_approvals"
	| "not_calculated"
	| null

export interface PeriodNextStepProps {
	payPeriodSlug: string
	runStatus: string
	canCalculate?: boolean
	canFinalize?: boolean
	canExport?: boolean
	finalizeBlockedReason?: FinalizeBlockedReason
}

function finalizeBlockedMessage(
	reason: FinalizeBlockedReason | undefined,
	translate: (key: string) => string,
) {
	switch(reason) {
		case "before_period_end":
			return translate("views.pay_periods.show.finalize_blocked_before_period_end")
		case "pending_approvals":
			return translate("views.pay_periods.show.finalize_blocked_pending")
		default:
			return null
	}
}

export function PeriodNextStep({
	payPeriodSlug,
	runStatus,
	canCalculate = false,
	canFinalize = false,
	canExport = false,
	finalizeBlockedReason = null,
}: PeriodNextStepProps) {
	const { t } = useTranslation()
	const showReviewAndClose = canCalculate && runStatus !== "finalized"
	const showBlockedReason = showReviewAndClose && !canFinalize
	const blockedMessage = showBlockedReason
		? finalizeBlockedMessage(finalizeBlockedReason, t)
		: null

	if(!showReviewAndClose && !canExport && !blockedMessage) {
		return null
	}

	return (
		<Group gap="sm" wrap="wrap" align="center">
			{ showReviewAndClose && (
				<Link
					as="button"
					href={ Routes.closePeriod(payPeriodSlug) }
					buttonProps={ { variant: "filled" } }
				>
					{ t("views.pay_periods.show.review_and_close") }
				</Link>
			) }
		</Group>
	)
}
