import { router } from "@inertiajs/react"
import { SimpleGrid } from "@mantine/core"
import { useModals } from "@mantine/modals"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Avatar,
	Badge,
	Box,
	Button,
	Group,
	Link,
	Modal,
	Presence,
	Section,
	Stack,
	Text,
	Title,
} from "@/components"
import { PlusIcon, PreviousIcon } from "@/components/Icons"
import { finalApproveWithWarning } from "@/domains/PayPeriods/finalApproveWithWarning"
import {
	employeeTotalHours,
	periodRangeLabel,
	type EmployeeHoursMap,
	type UnreviewedShiftRow,
} from "@/domains/PayPeriods/periodTypes"
import {
	authorizationRowsFromUsage,
	budgetForClient,
	IhssAuthorizationPanel,
	type IhssMonthUsage,
	MetricTile,
	SummaryReadout,
	SummaryReadoutBlock,
	SummaryReadoutHero,
	SummaryReadoutRow,
	SummarySplit,
} from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, initials, Routes } from "@/lib"

import { AddShiftForm } from "./AddShiftForm"
import {
	applyIhssToggleToShifts,
	type IhssToggleDelta,
	mergeAppliedHours,
	mergeShiftOtHours,
} from "./ihssToggle"
import { ReviewTable } from "./ReviewTable"

export interface EmployeeReviewBoardProps {
	employee: Schema.EmployeesIndex
	payPeriodId: string
	payPeriodSlug: string
	periodDates: [Date, Date]
	finalized: boolean
	canViewPayroll?: boolean
	canEditShifts?: boolean
	canApprove: boolean
	timesheet: Schema.TimesheetsShow | null
	shifts: Schema.ShiftsReview[]
	shiftExceptionReasons: Record<string, string[]>
	shiftOtHours: Record<string, number>
	employeeHours: EmployeeHoursMap
	unreviewedShifts?: UnreviewedShiftRow[]
	ihssMonthUsage?: IhssMonthUsage
	ihssClientNames?: Record<string, string>
	ihssAppliedHoursByOccurrence?: Record<string, number>
	ihssAssignmentMode?: string
	ihssCoEmployer?: boolean
	canEditIhss?: boolean
}

export function EmployeeReviewBoard({
	employee,
	payPeriodId,
	payPeriodSlug,
	periodDates,
	finalized,
	canViewPayroll = true,
	canEditShifts = !finalized,
	canApprove,
	timesheet,
	shifts,
	shiftExceptionReasons,
	shiftOtHours,
	employeeHours,
	unreviewedShifts = [],
	ihssMonthUsage = {},
	ihssClientNames = {},
	ihssAppliedHoursByOccurrence = {},
	ihssAssignmentMode = "shift",
	canEditIhss = false,
}: EmployeeReviewBoardProps) {
	const { t } = useTranslation()
	const modals = useModals()
	const periodRange = periodRangeLabel(periodDates)
	const [reviewShifts, setReviewShifts] = useState(shifts)
	const [reviewShiftOtHours, setReviewShiftOtHours] = useState(shiftOtHours)
	const [reviewEmployeeHours, setReviewEmployeeHours] = useState(employeeHours)
	const [reviewMonthUsage, setReviewMonthUsage] = useState(ihssMonthUsage)
	const [reviewClientNames, setReviewClientNames] = useState(ihssClientNames)
	const [reviewAppliedHours, setReviewAppliedHours] = useState(ihssAppliedHoursByOccurrence)
	const [prevShifts, setPrevShifts] = useState(shifts)
	const [prevShiftOtHours, setPrevShiftOtHours] = useState(shiftOtHours)
	const [prevEmployeeHours, setPrevEmployeeHours] = useState(employeeHours)
	const [prevMonthUsage, setPrevMonthUsage] = useState(ihssMonthUsage)
	const [prevClientNames, setPrevClientNames] = useState(ihssClientNames)
	const [prevAppliedHours, setPrevAppliedHours] = useState(ihssAppliedHoursByOccurrence)

	if(
		shifts !== prevShifts ||
		shiftOtHours !== prevShiftOtHours ||
		employeeHours !== prevEmployeeHours ||
		ihssMonthUsage !== prevMonthUsage ||
		ihssClientNames !== prevClientNames ||
		ihssAppliedHoursByOccurrence !== prevAppliedHours
	) {
		setPrevShifts(shifts)
		setPrevShiftOtHours(shiftOtHours)
		setPrevEmployeeHours(employeeHours)
		setPrevMonthUsage(ihssMonthUsage)
		setPrevClientNames(ihssClientNames)
		setPrevAppliedHours(ihssAppliedHoursByOccurrence)
		setReviewShifts(shifts)
		setReviewShiftOtHours(shiftOtHours)
		setReviewEmployeeHours(employeeHours)
		setReviewMonthUsage(ihssMonthUsage)
		setReviewClientNames(ihssClientNames)
		setReviewAppliedHours(ihssAppliedHoursByOccurrence)
	}

	const regularHours = reviewEmployeeHours.regular_hours ?? 0
	const otHours = reviewEmployeeHours.ot_hours ?? 0
	const doubleTimeHours = reviewEmployeeHours.double_time_hours ?? 0
	const ihssHours = reviewEmployeeHours.ihss_hours ?? 0
	const companyHours = reviewEmployeeHours.company_hours ?? 0
	const ptoHours = reviewEmployeeHours.pto_hours ?? 0
	const sickHours = reviewEmployeeHours.sick_hours ?? 0
	const holidayHours = reviewEmployeeHours.holiday_hours ?? 0
	const totalHours = employeeTotalHours(reviewEmployeeHours)
	const showIhssToggle = canEditIhss && ihssAssignmentMode === "shift"
	const isApproved = Boolean(timesheet?.approved_at)
	const noValue = t("views.timesheets.index.no_value")
	const employeeName = employee.full_name ?? employee.name ?? "-"

	const ihssClientIds = Object.keys(reviewMonthUsage)
	const ihssRemainingByClient = Object.fromEntries(
		ihssClientIds.map(clientId => [clientId, budgetForClient(reviewMonthUsage, clientId)?.remaining ?? 0]),
	)
	const ihssAuthorizationRows = authorizationRowsFromUsage(
		reviewMonthUsage,
		reviewClientNames,
	)
	const hoursValue = (value: number) => (
		<Presence>{ value > 0 ? `${formatter.number.decimal(value, 2)} hrs` : null }</Presence>
	)
	const hoursSummaryPanel = (
		<MetricTile title={ t("views.timesheets.employee_review.hours_summary") }>
			<SummaryReadout>
				<SummaryReadoutHero
					label={ t("views.timesheets.employee_review.total") }
					value={ hoursValue(totalHours) }
				/>
				<SimpleGrid cols={ { base: 1, sm: 2 } } spacing="lg">
					<SummaryReadoutBlock heading={ t("views.timesheets.employee_review.pay_hours") }>
						<SummaryReadoutRow
							label={ t("views.timesheets.employee_review.regular_hours") }
							value={ hoursValue(regularHours) }
						/>
						<SummaryReadoutRow
							label={ t("views.timesheets.employee_review.overtime") }
							value={ hoursValue(otHours) }
							alert={ otHours > 0 }
						/>
						<SummaryReadoutRow
							label={ t("views.timesheets.employee_review.footer_double_time") }
							value={ hoursValue(doubleTimeHours) }
							alert={ doubleTimeHours > 0 }
						/>
						<SummaryReadoutRow
							label={ t("views.timesheets.employee_review.pto_hours") }
							value={ hoursValue(ptoHours) }
						/>
						<SummaryReadoutRow
							label={ t("views.timesheets.employee_review.sick_hours") }
							value={ hoursValue(sickHours) }
						/>
						<SummaryReadoutRow
							label={ t("views.timesheets.employee_review.holiday_hours") }
							value={ hoursValue(holidayHours) }
						/>
					</SummaryReadoutBlock>
					<SummaryReadoutBlock heading={ t("views.timesheets.employee_review.funding") }>
						<SummaryReadoutRow
							label={ t("views.timesheets.employee_review.agency_hours") }
							value={ hoursValue(companyHours) }
						/>
						<SummaryReadoutRow
							label={ t("views.timesheets.employee_review.ihss_hours") }
							value={ hoursValue(ihssHours) }
						/>
					</SummaryReadoutBlock>
				</SimpleGrid>
			</SummaryReadout>
		</MetricTile>
	)

	const handleIhssToggle = (delta: IhssToggleDelta) => {
		setReviewShifts(current => applyIhssToggleToShifts(current, delta))
		setReviewShiftOtHours(current => mergeShiftOtHours(current, delta.shift_ot_hours))
		setReviewAppliedHours(current => mergeAppliedHours(current, delta.ihss_applied_hours_by_occurrence))
		if(delta.employee_hours) {
			setReviewEmployeeHours(current => ({ ...current, ...delta.employee_hours }))
		}
		if(delta.ihss_month_usage) {
			setReviewMonthUsage(delta.ihss_month_usage)
		}
	}

	return (
		<Box className={ classes.viewport }>
			<Box className={ classes.board }>
				<Section variant="panel" className={ classes.chrome }>
					<Group gap="md" align="center" wrap="wrap">
						<Avatar
							src={ undefined }
							radius="xl"
							size="lg"
							color={ employee.color ?? "gray" }
						>
							{ initials(employeeName) ?? "?" }
						</Avatar>
						<Box className={ classes.identity }>
							<Title order={ 2 }>{ employeeName }</Title>
							<Group gap="xs" wrap="wrap" align="center">
								{ periodRange && (
									<span className={ classes.subtitle }>{ periodRange }</span>
								) }
								<Badge variant="light" color={ isApproved ? "green" : "yellow" }>
									{ isApproved
										? t("views.timesheets.employee_review.status_approved")
										: t("views.timesheets.employee_review.status_pending") }
								</Badge>
							</Group>
						</Box>
					</Group>
					<Group gap="sm" wrap="wrap">
						{ canApprove && timesheet && !isApproved && (
							<Button
								variant="filled"
								onClick={ () => finalApproveWithWarning({
									modals,
									timesheetId: timesheet.id,
									unreviewedShifts,
									title: t("views.pay_periods.show.approve_with_gaps_title"),
									confirmLabel: t("views.pay_periods.show.approve_with_gaps_confirm"),
									cancelLabel: t("views.pay_periods.show.approve_with_gaps_cancel"),
									buildBody: (gapShifts) => (
										<Stack gap="xs">
											<Text size="sm">{ t("views.pay_periods.show.approve_with_gaps_body") }</Text>
											{ gapShifts.map(shift => (
												<Text key={ shift.id } size="sm" c="dimmed">
													{ t("views.pay_periods.show.unreviewed_shift_line", {
														client: shift.client_names.join(", ") || noValue,
														when: shift.starts_at
															? formatter.datetime.dateShort(shift.starts_at)
															: noValue,
													}) }
												</Text>
											)) }
										</Stack>
									),
								}) }
							>
								{ t("views.timesheets.employee_review.approve") }
							</Button>
						) }
						{ canApprove && timesheet && isApproved && (
							<Button
								variant="default"
								onClick={ () => router.post(Routes.unapproveTimesheet(timesheet.id)) }
							>
								{ t("views.timesheets.employee_review.unapprove") }
							</Button>
						) }
						{ canEditShifts && (
							<Modal
								title={ t("views.timesheets.employee_review.add_shift") }
								styles={ { content: { overflow: "visible" } } }
								trigger={ (
									<Button
										variant="light"
										leftSection={ <PlusIcon size={ 16 } /> }
									>
										{ t("views.timesheets.employee_review.add_shift") }
									</Button>
								) }
							>
								<AddShiftForm
									employeeId={ employee.id }
									employeeSlug={ employee.slug }
									payPeriodId={ payPeriodId }
									payPeriodSlug={ payPeriodSlug }
									periodDates={ periodDates }
								/>
							</Modal>
						) }
					</Group>
				</Section>

				{ ihssAuthorizationRows.length > 0
					? (
						<SummarySplit equal>
							{ hoursSummaryPanel }
							<IhssAuthorizationPanel rows={ ihssAuthorizationRows } />
						</SummarySplit>
					)
					: hoursSummaryPanel }

				<Section variant="panel" className={ classes.panel }>
					<ReviewTable
						shifts={ reviewShifts }
						shiftExceptionReasons={ shiftExceptionReasons }
						shiftOtHours={ reviewShiftOtHours }
						canEditTimes={ canEditShifts }
						employeeId={ employee.id }
						employeeSlug={ employee.slug }
						payPeriodId={ payPeriodId }
						payPeriodSlug={ payPeriodSlug }
						showIhss={ showIhssToggle }
						canEditIhss={ showIhssToggle }
						ihssAppliedHoursByOccurrence={ reviewAppliedHours }
						ihssRemainingByClient={ ihssRemainingByClient }
						onIhssToggle={ handleIhssToggle }
					/>
				</Section>

				{ canViewPayroll && (
					<Group>
						<Link
							as="button"
							href={ Routes.period(payPeriodSlug) }
							variant="default"
							leftSection={ <PreviousIcon size={ 16 } /> }
						>
							{ t("views.timesheets.employee_review.back") }
						</Link>
					</Group>
				) }
			</Box>
		</Box>
	)
}
