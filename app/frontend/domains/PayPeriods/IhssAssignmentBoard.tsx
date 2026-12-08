import { router } from "@inertiajs/react"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	ActionIcon,
	Box,
	Button,
	Group,
	Link,
	Section,
	Table,
	Text,
	Title,
	Tooltip,
} from "@/components"
import { InfoIcon, PreviousIcon } from "@/components/Icons"
import { NumberInput } from "@/components/Inputs"
import {
	budgetForClient,
	type IhssMonthUsage,
} from "@/features"
import * as board from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"

import * as classes from "./IhssAssignmentBoard.css"

function fitHoursToBudget(desired: number[], budget: number): number[] {
	const total = desired.reduce((sum, hours) => sum + hours, 0)
	if(budget <= 0 || total <= 0) return desired.map(() => 0)
	if(total <= budget) return desired.map(hours => Number(hours.toFixed(2)))

	let assigned = 0
	return desired.map((hours, index) => {
		if(index === desired.length - 1) {
			return Math.max(0, Number((budget - assigned).toFixed(2)))
		}

		const share = Number(((hours / total) * budget).toFixed(2))
		assigned += share
		return share
	})
}

export interface IhssAssignmentRow {
	employee_id: string
	employee_name: string
	client_id: string
	client_name: string
	hours: number
	authorized_hours?: number | null
	worked_hours?: number
	worked_overnight_hours?: number
	worked_day_hours?: number
	suggested_hours?: number
	weekly_hours?: number
}

export interface IhssAssignmentBoardProps {
	payPeriodSlug: string
	periodDates: [string, string]
	finalized: boolean
	clientId: string
	clientSlug: string
	clientName: string
	authorizedHours?: number | null
	assignmentRows: IhssAssignmentRow[]
	monthUsage?: IhssMonthUsage
	periodHoursByClient?: Record<string, number>
	months?: string[]
	periodWeeks?: number
	bucketMode?: string
}

export function IhssAssignmentBoard({
	payPeriodSlug,
	periodDates,
	finalized,
	clientId,
	clientSlug,
	clientName,
	authorizedHours,
	assignmentRows,
	monthUsage = {},
	periodHoursByClient = {},
	months = [],
	periodWeeks,
	bucketMode = "total",
}: IhssAssignmentBoardProps) {
	const { t } = useTranslation()
	const [periodStart, periodEnd] = periodDates
	const periodRange = periodStart && periodEnd ? formatter.datetime.range(periodStart, periodEnd) : ""
	const [rows, setRows] = useState(assignmentRows)
	const [weeksToApply, setWeeksToApply] = useState(periodWeeks && periodWeeks > 0 ? periodWeeks : 1)
	const [processing, setProcessing] = useState(false)
	const monthKey = months[0] ?? Object.keys(Object.values(monthUsage)[0] ?? {})[0]
	const authorized = authorizedHours ?? rows[0]?.authorized_hours ?? 0
	const showBuckets = bucketMode === "overnight_day"

	const assignedHours = useMemo(
		() => rows.reduce((total, row) => total + row.hours, 0),
		[rows],
	)

	const usedOutsidePeriod = Math.max(
		(budgetForClient(monthUsage, clientId, monthKey)?.used ?? 0) - (periodHoursByClient[clientId] ?? 0),
		0,
	)
	const liveRemaining = Math.max(authorized - usedOutsidePeriod - assignedHours, 0)
	const monthUsed = usedOutsidePeriod + assignedHours
	const overAuthorized = authorized <= 0 ? assignedHours > 0 : assignedHours > Math.max(authorized - usedOutsidePeriod, 0)
	const overWorked = rows.some(row => row.hours > (row.worked_hours ?? 0) && (row.worked_hours ?? 0) >= 0)
	const maxHours = authorized <= 0 ? 0 : Math.max(authorized - usedOutsidePeriod, 0)

	const updateHours = (index: number, hours: number | string) => {
		const next = [...rows]
		const current = next[index]
		if(!current) return

		next[index] = {
			...current,
			hours: typeof hours === "number" ? hours : Number(hours) || 0,
		}
		setRows(next)
	}

	const updateWeeklyHours = (index: number, hours: number | string) => {
		const next = [...rows]
		const current = next[index]
		if(!current) return

		next[index] = {
			...current,
			weekly_hours: typeof hours === "number" ? hours : Number(hours) || 0,
		}
		setRows(next)
	}

	const handleSuggest = () => {
		setRows(current => {
			const desired = current.map(row => Math.min(row.suggested_hours ?? 0, row.worked_hours ?? 0))
			const fitted = fitHoursToBudget(desired, maxHours)
			return current.map((row, index) => ({
				...row,
				hours: fitted[index] ?? 0,
			}))
		})
	}

	const handleApplyWeekly = () => {
		const factor = weeksToApply > 0 ? weeksToApply : 0
		setRows(current => {
			const desired = current.map(row => {
				const weekly = row.weekly_hours ?? 0
				const scaled = Number((weekly * factor).toFixed(2))
				return Math.min(scaled, row.worked_hours ?? 0)
			})
			const fitted = fitHoursToBudget(desired, maxHours)
			return current.map((row, index) => ({
				...row,
				hours: fitted[index] ?? 0,
			}))
		})
	}

	const handleClear = () => {
		setRows(current => current.map(row => ({
			...row,
			hours: 0,
		})))
	}

	const handleSave = () => {
		if(overAuthorized || overWorked) return

		setProcessing(true)
		router.patch(
			Routes.ihssClientPeriod(payPeriodSlug, clientSlug),
			{
				assignments: rows.map(row => ({
					employee_id: row.employee_id,
					client_id: clientId,
					hours: row.hours,
				})),
			},
			{
				onFinish: () => setProcessing(false),
			},
		)
	}

	return (
		<Box className={ board.viewport }>
			<Box className={ board.board }>
				<Section variant="panel" className={ board.chrome }>
					<Box className={ board.identity }>
						<Title order={ 2 }>{ t("views.pay_periods.ihss.client_heading") }</Title>
						<Title order={ 4 }>{ clientName }</Title>
						{ periodRange && (
							<span className={ board.subtitle }>{ periodRange }</span>
						) }
						<span className={ board.subtitle }>
							{ t("views.pay_periods.ihss.client_help") }
						</span>
						{ overAuthorized && (
							<Text size="sm" c="red">
								{ t("views.pay_periods.ihss.over_authorized") }
							</Text>
						) }
						{ overWorked && (
							<Text size="sm" c="red">
								{ t("views.pay_periods.ihss.over_worked") }
							</Text>
						) }
						<Box className={ classes.budgetRow }>
							<span className={ classes.budgetItem }>
								<span className={ classes.budgetLabel }>{ t("views.pay_periods.ihss.budget.authorized") }</span>
								<span className={ classes.budgetValue }>{ formatter.number.decimal(authorized, 2) }</span>
							</span>
							<span className={ classes.budgetItem }>
								<span className={ classes.budgetLabel }>{ t("views.pay_periods.ihss.budget.month_used") }</span>
								<span className={ overAuthorized ? `${classes.budgetValue} ${classes.budgetAlert}` : classes.budgetValue }>
									{ formatter.number.decimal(monthUsed, 2) }
								</span>
							</span>
							<span className={ classes.budgetItem }>
								<span className={ classes.budgetLabel }>{ t("views.pay_periods.ihss.budget.period_used") }</span>
								<span className={ classes.budgetValue }>{ formatter.number.decimal(assignedHours, 2) }</span>
							</span>
							<span className={ classes.budgetItem }>
								<span className={ classes.budgetLabel }>{ t("views.pay_periods.ihss.budget.remaining") }</span>
								<span className={ liveRemaining <= 0 || overAuthorized ? `${classes.budgetValue} ${classes.budgetAlert}` : classes.budgetValue }>
									{ formatter.number.decimal(liveRemaining, 2) }
								</span>
							</span>
						</Box>
					</Box>
				</Section>

				{ !finalized && rows.length > 0 && (
					<Section variant="panel" className={ board.panel }>
						<Box className={ classes.toolbar }>
							<Box className={ classes.weeksControl }>
								<span className={ classes.weeksLabel }>
									{ t("views.pay_periods.ihss.weeks_factor") }
								</span>
								<Box className={ classes.weeksInput }>
									<NumberInput
										name="weeks_factor"
										label=""
										aria-label={ t("views.pay_periods.ihss.weeks_factor") }
										value={ weeksToApply }
										onChange={ value => setWeeksToApply(typeof value === "number" ? value : Number(value) || 0) }
										decimalScale={ 2 }
										min={ 0 }
									/>
								</Box>
							</Box>
							<Tooltip
								label={ t("views.pay_periods.ihss.tools.apply_weekly_help") }
								multiline
								w={ 280 }
								withArrow
							>
								<Button variant="light" onClick={ handleApplyWeekly }>
									{ t("views.pay_periods.ihss.apply_weekly") }
								</Button>
							</Tooltip>
							<Tooltip
								label={ t("views.pay_periods.ihss.tools.suggest_help") }
								multiline
								w={ 280 }
								withArrow
							>
								<Button variant="light" onClick={ handleSuggest }>
									{ t("views.pay_periods.ihss.suggest") }
								</Button>
							</Tooltip>
							<span className={ classes.toolbarSpacer } />
							<Button variant="subtle" color="gray" onClick={ handleClear }>
								{ t("views.pay_periods.ihss.clear") }
							</Button>
						</Box>
					</Section>
				) }

				<Section variant="panel" className={ board.panel }>
					<Table
						data={ rows }
						emptyMessage={ (
							<Text size="sm" c="dimmed">{ t("views.pay_periods.ihss.empty_client") }</Text>
						) }
					>
						<Table.Head>
							<Table.Row>
								<Table.HeadCell>{ t("views.pay_periods.ihss.employee") }</Table.HeadCell>
								<Table.HeadCell>{ t("views.pay_periods.ihss.worked") }</Table.HeadCell>
								{ showBuckets && (
									<>
										<Table.HeadCell>{ t("views.pay_periods.ihss.worked_overnight") }</Table.HeadCell>
										<Table.HeadCell>{ t("views.pay_periods.ihss.worked_day") }</Table.HeadCell>
									</>
								) }
								{ !finalized && (
									<Table.HeadCell>
										<span className={ classes.columnHelp }>
											{ t("views.pay_periods.ihss.weekly_hours") }
											<Tooltip
												label={ t("views.pay_periods.ihss.weekly_hours_help") }
												multiline
												w={ 280 }
												withArrow
											>
												<ActionIcon
													variant="transparent"
													color="gray"
													size="xs"
													aria-label={ t("views.pay_periods.ihss.weekly_hours_help") }
												>
													<InfoIcon size={ 14 } />
												</ActionIcon>
											</Tooltip>
										</span>
									</Table.HeadCell>
								) }
								<Table.HeadCell className={ classes.claimColumn }>
									{ t("views.pay_periods.ihss.hours") }
								</Table.HeadCell>
							</Table.Row>
						</Table.Head>
						<Table.Body>
							<Table.RowIterator>
								{ (row: IhssAssignmentRow, index) => {
									const worked = row.worked_hours ?? 0
									const rowOverWorked = row.hours > worked && worked >= 0

									return (
										<Table.Row key={ row.employee_id }>
											<Table.Cell>
												<Text size="sm">{ row.employee_name }</Text>
											</Table.Cell>
											<Table.Cell>
												<Text size="sm" c={ rowOverWorked ? "red" : undefined }>
													{ formatter.number.decimal(worked, 2) }
													{ rowOverWorked && (
														<>
															{ " " }
															{ t("views.pay_periods.ihss.above_worked") }
														</>
													) }
												</Text>
											</Table.Cell>
											{ showBuckets && (
												<>
													<Table.Cell>
														<Text size="sm">
															{ formatter.number.decimal(row.worked_overnight_hours ?? 0, 2) }
														</Text>
													</Table.Cell>
													<Table.Cell>
														<Text size="sm">
															{ formatter.number.decimal(row.worked_day_hours ?? 0, 2) }
														</Text>
													</Table.Cell>
												</>
											) }
											{ !finalized && (
												<Table.Cell>
													<NumberInput
														name={ `weekly_hours_${row.employee_id}` }
														label=""
														value={ row.weekly_hours ?? 0 }
														onChange={ value => updateWeeklyHours(index, value ?? 0) }
														decimalScale={ 2 }
														min={ 0 }
														w={ 100 }
														disabled={ authorized <= 0 }
													/>
												</Table.Cell>
											) }
											<Table.Cell className={ classes.claimColumn }>
												{ finalized
													? (
														<Text size="sm">{ formatter.number.decimal(row.hours, 2) }</Text>
													)
													: (
														<NumberInput
															name={ `ihss_hours_${row.employee_id}` }
															label=""
															value={ row.hours }
															onChange={ value => updateHours(index, value ?? 0) }
															decimalScale={ 2 }
															min={ 0 }
															max={ Math.min(maxHours, worked) }
															w={ 100 }
															disabled={ authorized <= 0 }
														/>
													) }
											</Table.Cell>
										</Table.Row>
									)
								} }
							</Table.RowIterator>
						</Table.Body>
					</Table>

					{ !finalized && rows.length > 0 && (
						<Group mt="md" justify="space-between">
							<Link
								as="button"
								href={ Routes.ihssPeriod(payPeriodSlug) }
								variant="default"
								leftSection={ <PreviousIcon size={ 16 } /> }
							>
								{ t("views.pay_periods.ihss.back_to_overview") }
							</Link>
							<Button
								onClick={ handleSave }
								loading={ processing }
								disabled={ overAuthorized || overWorked }
							>
								{ t("views.pay_periods.ihss.save") }
							</Button>
						</Group>
					) }
				</Section>

				{ (finalized || rows.length === 0) && (
					<Group>
						<Link
							as="button"
							href={ Routes.ihssPeriod(payPeriodSlug) }
							variant="default"
							leftSection={ <PreviousIcon size={ 16 } /> }
						>
							{ t("views.pay_periods.ihss.back_to_overview") }
						</Link>
					</Group>
				) }
			</Box>
		</Box>
	)
}
