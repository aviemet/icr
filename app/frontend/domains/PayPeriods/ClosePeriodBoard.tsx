import { router } from "@inertiajs/react"
import { useState } from "react"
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
import { PreviousIcon } from "@/components/Icons"
import {
	SummaryLeftColumn,
	SummaryReadout,
	SummaryReadoutBlock,
	SummaryReadoutHero,
	SummaryReadoutRow,
	SummarySplit,
} from "@/features"
import * as board from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"

import * as classes from "./ClosePeriodBoard.css"
import { periodRangeLabel, type FinalizeBlockedReason } from "./periodTypes"

export interface ReadinessGate {
	key: string
	passed: boolean
}

export interface CloseSummary {
	total_count: number
	approved_count: number
	pending_count: number
	flagged_count: number
	facilitator_pending_shift_count: number
	total_hours: number
	regular_hours: number
	ot_hours: number
	double_time_hours: number
	overtime_hours: number
	company_hours: number
	ihss_hours: number
}

export interface ClockIssueCounts {
	missing: number
	open: number
	needs_review: number
}

export interface ClosePeriodBoardProps {
	payPeriodSlug: string
	periodDates: [string, string]
	canFinalize: boolean
	finalizeBlockedReason?: FinalizeBlockedReason
	readinessChecklist: ReadinessGate[]
	summary: CloseSummary
	clockIssueCounts?: ClockIssueCounts
}

function gateLabel(key: string, translate: (key: string) => string) {
	switch(key) {
		case "period_ended":
			return translate("views.pay_periods.close.gate_period_ended")
		case "all_approved":
			return translate("views.pay_periods.close.gate_all_approved")
		default:
			return key
	}
}

export function ClosePeriodBoard({
	payPeriodSlug,
	periodDates,
	canFinalize,
	readinessChecklist,
	summary,
	clockIssueCounts,
}: ClosePeriodBoardProps) {
	const { t } = useTranslation()
	const [processing, setProcessing] = useState(false)
	const periodRange = periodRangeLabel(periodDates)
	const hasClockIssues = clockIssueCounts !== undefined && Object.values(clockIssueCounts).some(count => count > 0)
	const formatHours = (count: number) => t("views.timesheets.index.summary_hours", {
		count: formatter.number.decimal(count, 2),
	})

	const commitClose = () => {
		setProcessing(true)
		router.post(Routes.finalizePeriod(payPeriodSlug), {}, {
			onFinish: () => setProcessing(false),
		})
	}

	return (
		<Box className={ board.viewport }>
			<Box className={ board.board }>
				<SummarySplit>
					<SummaryLeftColumn>
						<Section variant="panel" className={ board.chrome }>
							<Box className={ board.identity }>
								<Title order={ 2 }>{ t("views.pay_periods.close.title") }</Title>
								{ periodRange && (
									<span className={ board.subtitle }>
										{ t("views.pay_periods.close.for_period", { range: periodRange }) }
									</span>
								) }
								<span className={ board.subtitle }>
									{ t("views.pay_periods.close.what_body") }
								</span>
							</Box>
						</Section>

						<Section variant="panel" className={ classes.closePanel }>
							<Box className={ classes.panelSection }>
								<span className={ classes.sectionTitle }>
									{ t("views.pay_periods.close.explain_title") }
								</span>
								<Box className={ classes.prose }>
									<p className={ classes.proseText }>
										{ t("views.pay_periods.close.explain_p1") }
									</p>
									<p className={ classes.proseText }>
										{ t("views.pay_periods.close.explain_p2") }
									</p>
								</Box>
							</Box>

							<Box className={ classes.panelSection }>
								<span className={ classes.sectionTitle }>
									{ t("views.pay_periods.close.checklist_title") }
								</span>
								<Box className={ classes.requirements }>
									{ readinessChecklist.map(gate => (
										<Box key={ gate.key } className={ classes.requirementRow }>
											<Badge
												variant="light"
												color={ gate.passed ? "green" : "orange" }
												size="sm"
											>
												{ gate.passed
													? t("views.pay_periods.close.gate_passed")
													: t("views.pay_periods.close.gate_failed") }
											</Badge>
											<span className={ classes.requirementLabel }>
												{ gateLabel(gate.key, t) }
											</span>
										</Box>
									)) }
								</Box>
							</Box>

							{ hasClockIssues && (
								<Box className={ classes.panelSection }>
									<span className={ classes.sectionTitle }>
										{ t("views.pay_periods.close.clock_title") }
									</span>
									<SummaryReadoutRow
										label={ t("views.pay_periods.close.clock_missing") }
										value={ clockIssueCounts.missing }
									/>
									<SummaryReadoutRow
										label={ t("views.pay_periods.close.clock_open") }
										value={ clockIssueCounts.open }
									/>
									<SummaryReadoutRow
										label={ t("views.pay_periods.close.clock_needs_review") }
										value={ clockIssueCounts.needs_review }
									/>
									<p className={ classes.proseText }>{ t("views.pay_periods.close.clock_note") }</p>
									<Link href={ Routes.evvReview({ period: payPeriodSlug }) }>{ t("views.pay_periods.close.clock_review_link") }</Link>
								</Box>
							) }

							<Box className={ classes.panelSection }>
								<Box className={ classes.actions }>
									<Group gap="sm" wrap="wrap">
										<Button
											variant="filled"
											color="red"
											loading={ processing }
											disabled={ !canFinalize || processing }
											onClick={ commitClose }
										>
											{ t("views.pay_periods.close.commit") }
										</Button>
										<Link
											as="button"
											href={ Routes.period(payPeriodSlug) }
											variant="default"
											leftSection={ <PreviousIcon size={ 16 } /> }
										>
											{ t("views.pay_periods.close.cancel") }
										</Link>
									</Group>
								</Box>
							</Box>
						</Section>
					</SummaryLeftColumn>

					<Section variant="panel" className={ board.panel }>
						<SummaryReadout>
							<Title order={ 4 }>{ t("views.pay_periods.close.snapshot_title") }</Title>

							<SummaryReadoutHero
								label={ t("views.pay_periods.close.total_hours") }
								value={ formatHours(summary.total_hours) }
							/>

							<SummaryReadoutBlock heading={ t("views.pay_periods.close.group_timesheets") }>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.employees") }
									value={ summary.total_count }
								/>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.approved") }
									value={ t("views.pay_periods.index.summary.approved", {
										approved: summary.approved_count,
										total: summary.total_count,
									}) }
								/>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.pending") }
									value={ summary.pending_count }
								/>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.flagged") }
									value={ summary.flagged_count }
								/>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.facilitator_pending") }
									value={ summary.facilitator_pending_shift_count }
								/>
							</SummaryReadoutBlock>

							<SummaryReadoutBlock heading={ t("views.pay_periods.close.group_pay") }>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.regular") }
									value={ formatHours(summary.regular_hours) }
								/>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.overtime") }
									value={ formatHours(summary.ot_hours) }
								/>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.double_time") }
									value={ formatHours(summary.double_time_hours) }
								/>
							</SummaryReadoutBlock>

							<SummaryReadoutBlock heading={ t("views.pay_periods.close.group_funding") }>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.company") }
									value={ formatHours(summary.company_hours) }
								/>
								<SummaryReadoutRow
									label={ t("views.pay_periods.close.ihss") }
									value={ formatHours(summary.ihss_hours) }
								/>
							</SummaryReadoutBlock>
						</SummaryReadout>
					</Section>
				</SummarySplit>
			</Box>
		</Box>
	)
}
