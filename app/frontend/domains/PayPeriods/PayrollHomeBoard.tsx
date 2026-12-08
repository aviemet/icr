import { router } from "@inertiajs/react"
import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import {
	Badge,
	Box,
	Button,
	Group,
	Link,
	Section,
	Title,
} from "@/components"
import { CheckIcon, ClockIcon, WarningTriangleIcon } from "@/components/Icons"
import { MetricTile, MetricValue } from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"

import { payrollDueDateLabel } from "./dueDateLabel"
import { PayPeriodsTable, type PayPeriodRow } from "./Table"
import { periodRunStatusLabel, periodWorkflowLabel } from "./workflow"

interface PeriodSummary {
	pay_period_id: string
	pay_period_slug: string
	starts_at: string
	ends_at: string
	payroll_due_date: string
	finalized_at?: string
	run_status?: string
	workflow_status: string
	approval_window_open: boolean
	total_count: number
	approved_count: number
	pending_count: number
	flagged_count: number
	overtime_hours: number
}

export interface PayrollHomeBoardProps {
	current_summary: PeriodSummary
	can_finalize: boolean
	can_calculate?: boolean
	can_export: boolean
	periods: PayPeriodRow[]
}

export function PayrollHomeBoard({
	current_summary,
	can_finalize,
	can_calculate = false,
	can_export,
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
	const pendingTone = current_summary.pending_count > 0 ? "alert" : "default"
	const flaggedTone = current_summary.flagged_count > 0 ? "alert" : "default"

	return (
		<Box className={ classes.viewport }>
			<Box className={ classes.board }>
				<Section variant="panel" className={ classes.chrome }>
					<Box className={ classes.identity }>
						<Title order={ 2 }>{ t("views.pay_periods.index.title") }</Title>
						<Group gap="sm" wrap="wrap" align="center">
							<Link as="button" href={ reviewHref }>
								{ periodRange }
							</Link>
							<Badge variant="light" size="sm">
								{ periodRunStatusLabel(runStatus, t) }
							</Badge>
							<span className={ classes.subtitle }>
								{ periodWorkflowLabel(current_summary.workflow_status, t) }
							</span>
						</Group>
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
					{ (can_calculate || can_finalize || can_export) && (
						<Group gap="sm" wrap="wrap">
							{ can_calculate && runStatus === "open" && (
								<Button
									variant="filled"
									onClick={ () => router.post(Routes.calculatePeriod(payPeriodSlug)) }
								>
									{ t("views.pay_periods.show.calculate") }
								</Button>
							) }
							{ can_calculate && runStatus === "calculated" && (
								<Button
									variant="default"
									onClick={ () => router.post(Routes.calculatePeriod(payPeriodSlug)) }
								>
									{ t("views.pay_periods.show.recalculate") }
								</Button>
							) }
							{ can_finalize && (
								<Button
									variant="filled"
									onClick={ () => router.post(Routes.finalizePeriod(payPeriodSlug)) }
								>
									{ t("views.pay_periods.show.finalize") }
								</Button>
							) }
							{ can_export && (
								<Button
									component="a"
									href={ Routes.exportPeriod(payPeriodSlug) }
									variant="default"
								>
									{ t("views.pay_periods.show.export") }
								</Button>
							) }
						</Group>
					) }
				</Section>

				<Box className={ classes.metricStrip }>
					<MetricTile
						title={ t("views.pay_periods.index.summary.pending") }
						tone={ pendingTone }
						icon={ <ClockIcon size={ 16 } /> }
					>
						<MetricValue href={ pendingHref }>
							{ current_summary.pending_count }
						</MetricValue>
					</MetricTile>
					<MetricTile
						title={ t("views.pay_periods.index.summary.flagged") }
						tone={ flaggedTone }
						icon={ <WarningTriangleIcon size={ 16 } /> }
					>
						<MetricValue href={ flaggedHref }>
							{ current_summary.flagged_count }
						</MetricValue>
					</MetricTile>
					<MetricTile
						title={ t("views.pay_periods.index.summary.overtime") }
						icon={ <ClockIcon size={ 16 } /> }
					>
						<MetricValue href={ reviewHref }>
							{ t("views.timesheets.index.summary_hours", { count: current_summary.overtime_hours }) }
						</MetricValue>
					</MetricTile>
					<MetricTile
						title={ t("views.pay_periods.index.summary.approved_label") }
						icon={ <CheckIcon size={ 16 } /> }
					>
						<MetricValue href={ approvedHref }>
							{ t("views.pay_periods.index.summary.approved", {
								approved: current_summary.approved_count,
								total: current_summary.total_count,
							}) }
						</MetricValue>
					</MetricTile>
				</Box>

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
