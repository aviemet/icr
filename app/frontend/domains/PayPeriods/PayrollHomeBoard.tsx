import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import {
	Badge,
	Box,
	Group,
	Link,
	Section,
	Title,
} from "@/components"
import {
	MetricTile,
	SummaryLeftColumn,
	SummaryReadout,
	SummaryReadoutRow,
	SummarySplit,
} from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"

import { payrollDueDateLabel } from "./dueDateLabel"
import { PeriodNextStep } from "./PeriodNextStep"
import { PayPeriodsTable, type PayPeriodRow } from "./Table"
import {
	periodLifecycleLabel,
	periodNextActionKey,
	type PeriodViewerRole,
} from "./workflow"

interface PeriodSummary {
	pay_period_id: string
	pay_period_slug: string
	starts_at: string
	ends_at: string
	payroll_due_date: string
	finalized_at?: string
	run_status?: string
	total_count: number
	approved_count: number
	pending_count: number
	flagged_count: number
	overtime_hours: number
}

type FinalizeBlockedReason =
	| "already_finalized"
	| "before_period_end"
	| "pending_approvals"
	| "not_calculated"
	| null

export interface PayrollHomeBoardProps {
	current_summary: PeriodSummary
	can_finalize: boolean
	can_calculate?: boolean
	can_export: boolean
	finalize_blocked_reason?: FinalizeBlockedReason
	calculation_invalidated?: boolean
	periods: PayPeriodRow[]
}

export function PayrollHomeBoard({
	current_summary,
	can_finalize,
	can_calculate = false,
	can_export,
	finalize_blocked_reason = null,
	calculation_invalidated = false,
	periods,
}: PayrollHomeBoardProps) {
	const { t } = useTranslation()
	const periodRange = formatter.datetime.range(current_summary.starts_at, current_summary.ends_at)
	const dueInDays = current_summary.payroll_due_date
		? dayjs(current_summary.payroll_due_date).startOf("day").diff(dayjs().startOf("day"), "day")
		: 0
	const payPeriodId = current_summary.pay_period_id
	const payPeriodSlug = current_summary.pay_period_slug
	const runStatus = current_summary.run_status || (current_summary.finalized_at ? "finalized" : "open")
	const reviewHref = Routes.period(payPeriodSlug)
	const pendingHref = Routes.period(payPeriodSlug, { tab: "needs_approval" })
	const flaggedHref = Routes.period(payPeriodSlug, { tab: "flagged" })
	const approvedHref = Routes.period(payPeriodSlug, { tab: "approved" })
	const role: PeriodViewerRole = can_calculate || can_finalize || can_export ? "director" : "facilitator"
	const nextActionKey = periodNextActionKey(runStatus, role, calculation_invalidated)

	return (
		<Box className={ classes.viewport }>
			<Box className={ classes.board }>
				<SummarySplit>
					<SummaryLeftColumn>
						<Section variant="panel" className={ classes.chrome }>
							<Box className={ classes.identity }>
								<Title order={ 2 }>{ t("views.pay_periods.index.title") }</Title>
								<Group gap="sm" wrap="wrap" align="center">
									<Link as="button" href={ reviewHref }>
										{ periodRange }
									</Link>
									<Badge variant="light" size="sm">
										{ periodLifecycleLabel(runStatus, t) }
									</Badge>
								</Group>
								<span className={ classes.subtitle }>{ t(nextActionKey) }</span>
								<span className={ classes.subtitle }>
									{ t("views.pay_periods.show.approved_progress", {
										approved: current_summary.approved_count,
										total: current_summary.total_count,
									}) }
								</span>
								{ current_summary.finalized_at
									? (
										<span className={ classes.subtitle }>
											{ t("views.pay_periods.index.summary.finalized_on", {
												date: formatter.datetime.dateShort(current_summary.finalized_at),
											}) }
										</span>
									)
									: (
										<span className={ classes.subtitle }>
											{ payrollDueDateLabel(dueInDays, t, {
												dueInDays: "views.pay_periods.index.summary.due_in_days",
												overdueByDays: "views.pay_periods.index.summary.overdue_by_days",
											}) }
										</span>
									) }
							</Box>
							<PeriodNextStep
								payPeriodSlug={ payPeriodSlug }
								runStatus={ runStatus }
								canCalculate={ can_calculate }
								canFinalize={ can_finalize }
								canExport={ can_export }
								finalizeBlockedReason={ finalize_blocked_reason }
							/>
						</Section>
					</SummaryLeftColumn>

					<MetricTile title={ t("views.pay_periods.index.summary.title") }>
						<SummaryReadout>
							<SummaryReadoutRow
								label={ t("views.pay_periods.index.summary.pending") }
								value={ (
									<Link href={ pendingHref }>
										{ current_summary.pending_count }
									</Link>
								) }
								alert={ current_summary.pending_count > 0 }
							/>
							<SummaryReadoutRow
								label={ t("views.pay_periods.index.summary.flagged") }
								value={ (
									<Link href={ flaggedHref }>
										{ current_summary.flagged_count }
									</Link>
								) }
								alert={ current_summary.flagged_count > 0 }
							/>
							<SummaryReadoutRow
								label={ t("views.pay_periods.index.summary.overtime") }
								value={ (
									<Link href={ reviewHref }>
										{ t("views.timesheets.index.summary_hours", { count: current_summary.overtime_hours }) }
									</Link>
								) }
							/>
							<SummaryReadoutRow
								label={ t("views.pay_periods.index.summary.approved_label") }
								value={ (
									<Link href={ approvedHref }>
										{ t("views.pay_periods.index.summary.approved", {
											approved: current_summary.approved_count,
											total: current_summary.total_count,
										}) }
									</Link>
								) }
							/>
						</SummaryReadout>
					</MetricTile>
				</SummarySplit>

				<Section variant="panel" className={ classes.panel }>
					<Title order={ 4 }>{ t("views.pay_periods.index.periods") }</Title>
					<PayPeriodsTable
						periods={ periods }
						currentPeriodId={ payPeriodId }
					/>
				</Section>
			</Box>
		</Box>
	)
}
