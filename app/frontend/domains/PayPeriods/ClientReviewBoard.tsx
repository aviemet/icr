import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Box,
	Group,
	Link,
	Section,
	Title,
} from "@/components"
import { PreviousIcon } from "@/components/Icons"
import { Select } from "@/components/Inputs"
import {
	applyIhssToggleToShifts,
	type IhssToggleDelta,
	mergeAppliedHours,
	mergeShiftOtHours,
} from "@/domains/TimeSheets/ihssToggle"
import { ReviewHoursTotals } from "@/domains/TimeSheets/ReviewHoursTotals"
import {
	budgetForClient,
	IhssAuthorizationPanel,
	type IhssMonthUsage,
	rowFromBudget,
	SummarySplit,
} from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { Routes } from "@/lib"

import { clientHasIhss } from "./clientHasIhss"
import {
	type ClientHoursSlice,
	type ClientPeriodEmployee,
	defaultEmployeeId,
	EMPTY_CLIENT_HOURS,
	employeeOptionsFromEmployees,
	resolveSelectedEmployeeId,
} from "./clientShiftEmployees"
import { ClientShiftsTable } from "./ClientShiftsTable"
import { periodRangeLabel } from "./periodTypes"

export interface ClientReviewBoardProps {
	payPeriodId: string
	payPeriodSlug: string
	periodDates: [string, string]
	finalized: boolean
	canFacilitatorApprove: boolean
	periodClient: Schema.ClientsPersisted
	periodEmployees: ClientPeriodEmployee[]
	shifts: Schema.ShiftsReview[]
	shiftExceptionReasons: Record<string, string[]>
	shiftOtHours: Record<string, number>
	shiftDoubleTimeHours?: Record<string, number>
	employeeClientHours?: Record<string, ClientHoursSlice>
	ihssHoursUsed?: number
	ihssMonthUsage?: IhssMonthUsage
	ihssAppliedHoursByOccurrence?: Record<string, number>
	ihssAssignmentMode?: string
	canEditIhss?: boolean
}

export function ClientReviewBoard({
	payPeriodId,
	payPeriodSlug,
	periodDates,
	finalized,
	canFacilitatorApprove,
	periodClient,
	periodEmployees,
	shifts,
	shiftExceptionReasons,
	shiftOtHours,
	employeeClientHours = {},
	ihssHoursUsed = 0,
	ihssMonthUsage = {},
	ihssAppliedHoursByOccurrence = {},
	ihssAssignmentMode = "shift",
	canEditIhss = false,
}: ClientReviewBoardProps) {
	const { t } = useTranslation()
	const periodRange = periodRangeLabel(periodDates)
	const clientName = periodClient.full_name ?? periodClient.name
	const showIhss = clientHasIhss(periodClient) && ihssAssignmentMode === "shift"
	const employeeOptions = useMemo(
		() => employeeOptionsFromEmployees(periodEmployees),
		[periodEmployees],
	)
	const [reviewShifts, setReviewShifts] = useState(shifts)
	const [reviewShiftOtHours, setReviewShiftOtHours] = useState(shiftOtHours)
	const [reviewEmployeeClientHours, setReviewEmployeeClientHours] = useState(employeeClientHours)
	const [reviewIhssHoursUsed, setReviewIhssHoursUsed] = useState(ihssHoursUsed)
	const [reviewMonthUsage, setReviewMonthUsage] = useState(ihssMonthUsage)
	const [reviewAppliedHours, setReviewAppliedHours] = useState(ihssAppliedHoursByOccurrence)
	const [selectedEmployeeId, setSelectedEmployeeId] = useState<string | null>(
		() => defaultEmployeeId(shifts, employeeOptionsFromEmployees(periodEmployees)),
	)
	const [prevShifts, setPrevShifts] = useState(shifts)
	const [prevShiftOtHours, setPrevShiftOtHours] = useState(shiftOtHours)
	const [prevEmployeeClientHours, setPrevEmployeeClientHours] = useState(employeeClientHours)
	const [prevIhssHoursUsed, setPrevIhssHoursUsed] = useState(ihssHoursUsed)
	const [prevMonthUsage, setPrevMonthUsage] = useState(ihssMonthUsage)
	const [prevAppliedHours, setPrevAppliedHours] = useState(ihssAppliedHoursByOccurrence)
	const [prevEmployeeOptions, setPrevEmployeeOptions] = useState(employeeOptions)

	if(
		shifts !== prevShifts ||
		shiftOtHours !== prevShiftOtHours ||
		employeeClientHours !== prevEmployeeClientHours ||
		ihssHoursUsed !== prevIhssHoursUsed ||
		ihssMonthUsage !== prevMonthUsage ||
		ihssAppliedHoursByOccurrence !== prevAppliedHours
	) {
		setPrevShifts(shifts)
		setPrevShiftOtHours(shiftOtHours)
		setPrevEmployeeClientHours(employeeClientHours)
		setPrevIhssHoursUsed(ihssHoursUsed)
		setPrevMonthUsage(ihssMonthUsage)
		setPrevAppliedHours(ihssAppliedHoursByOccurrence)
		setReviewShifts(shifts)
		setReviewShiftOtHours(shiftOtHours)
		setReviewEmployeeClientHours(employeeClientHours)
		setReviewIhssHoursUsed(ihssHoursUsed)
		setReviewMonthUsage(ihssMonthUsage)
		setReviewAppliedHours(ihssAppliedHoursByOccurrence)
	}

	const nextSelectedEmployeeId = resolveSelectedEmployeeId(
		selectedEmployeeId,
		reviewShifts,
		employeeOptions,
	)
	if(
		employeeOptions !== prevEmployeeOptions ||
		nextSelectedEmployeeId !== selectedEmployeeId
	) {
		setPrevEmployeeOptions(employeeOptions)
		if(nextSelectedEmployeeId !== selectedEmployeeId) {
			setSelectedEmployeeId(nextSelectedEmployeeId)
		}
	}

	const budget = budgetForClient(reviewMonthUsage, periodClient.id)
	const ihssAuthorizationRows = budget
		? [rowFromBudget(
			periodClient.id,
			clientName,
			budget,
			reviewIhssHoursUsed,
		)]
		: []
	const selectedHours = selectedEmployeeId
		? (reviewEmployeeClientHours[selectedEmployeeId] ?? EMPTY_CLIENT_HOURS)
		: EMPTY_CLIENT_HOURS
	const regularHours = selectedHours.regular_hours
	const otHours = selectedHours.ot_hours
	const doubleTimeHours = selectedHours.double_time_hours
	const ihssHours = selectedHours.ihss_hours
	const hourTotalRows = [
		{
			key: "regular",
			label: t("views.timesheets.employee_review.footer_regular"),
			hours: regularHours,
		},
		{
			key: "ot",
			label: t("views.timesheets.employee_review.footer_overtime"),
			hours: otHours,
			alert: otHours > 0,
		},
		{
			key: "double_time",
			label: t("views.timesheets.employee_review.footer_double_time"),
			hours: doubleTimeHours,
			alert: doubleTimeHours > 0,
		},
		...(showIhss
			? [{
				key: "ihss",
				label: t("views.timesheets.employee_review.ihss_hours"),
				hours: ihssHours,
			}]
			: []),
	]
	const handleIhssToggle = (delta: IhssToggleDelta) => {
		setReviewShifts(current => applyIhssToggleToShifts(current, delta))
		setReviewShiftOtHours(current => mergeShiftOtHours(current, delta.shift_ot_hours))
		setReviewAppliedHours(current => mergeAppliedHours(current, delta.ihss_applied_hours_by_occurrence))
		if(typeof delta.ihss_hours_used === "number") {
			setReviewIhssHoursUsed(delta.ihss_hours_used)
		}
		if(delta.ihss_month_usage) {
			setReviewMonthUsage(delta.ihss_month_usage)
		}
		if(delta.employee_client_hours) {
			setReviewEmployeeClientHours(current => ({ ...current, ...delta.employee_client_hours }))
		}
	}

	return (
		<Box className={ classes.viewport }>
			<Box className={ classes.board }>
				<Section variant="panel" className={ classes.chrome }>
					<Box className={ classes.identity }>
						<Title order={ 2 }>
							{ `${t("views.clients.show.title")}: ${clientName}` }
						</Title>
						{ periodRange && (
							<span className={ classes.subtitle }>{ periodRange }</span>
						) }
						{ finalized && (
							<span className={ classes.subtitle }>
								{ t("views.pay_periods.client_show.finalized_locked") }
							</span>
						) }
						<span className={ classes.subtitle }>
							{ t("views.pay_periods.client_show.help") }
						</span>
						{ employeeOptions.length > 0
							? (
								<Select
									name="employee_id"
									label={ t("views.pay_periods.client_show.employee_label") }
									placeholder={ t("views.pay_periods.client_show.employee_placeholder") }
									options={ employeeOptions }
									value={ selectedEmployeeId }
									onChange={ setSelectedEmployeeId }
									searchable
									clearable={ false }
								/>
							)
							: (
								<span className={ classes.subtitle }>
									{ t("views.pay_periods.client_show.no_employees") }
								</span>
							) }
					</Box>
				</Section>

				{ selectedEmployeeId && showIhss
					? (
						<SummarySplit equal>
							<ReviewHoursTotals rows={ hourTotalRows } />
							<IhssAuthorizationPanel
								rows={ ihssAuthorizationRows }
								showPeriodUsed
							/>
						</SummarySplit>
					)
					: selectedEmployeeId
						? <ReviewHoursTotals rows={ hourTotalRows } />
						: showIhss
							? (
								<IhssAuthorizationPanel
									rows={ ihssAuthorizationRows }
									showPeriodUsed
								/>
							)
							: null }

				<ClientShiftsTable
					payPeriodId={ payPeriodId }
					payPeriodSlug={ payPeriodSlug }
					clientId={ periodClient.id }
					clientSlug={ periodClient.slug }
					employees={ periodEmployees }
					selectedEmployeeId={ selectedEmployeeId }
					shifts={ reviewShifts }
					shiftExceptionReasons={ shiftExceptionReasons }
					shiftOtHours={ reviewShiftOtHours }
					canFacilitatorApprove={ canFacilitatorApprove }
					canEditTimes={ !finalized }
					showIhss={ showIhss }
					canEditIhss={ showIhss && canEditIhss && ihssAssignmentMode === "shift" }
					ihssAppliedHoursByOccurrence={ reviewAppliedHours }
					ihssRemaining={ budget?.remaining ?? 0 }
					onIhssToggle={ handleIhssToggle }
					panelClassName={ classes.panel }
				/>

				<Group>
					<Link
						as="button"
						href={ Routes.clientsPeriod(payPeriodSlug) }
						variant="default"
						leftSection={ <PreviousIcon size={ 16 } /> }
					>
						{ t("views.pay_periods.client_show.back_to_clients") }
					</Link>
				</Group>
			</Box>
		</Box>
	)
}
