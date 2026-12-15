import { router } from "@inertiajs/react"
import axios from "axios"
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
import { IhssAuthorizationPanel } from "@/features"
import * as board from "@/features/RecordShow/BoardPrimitives.css"
import { assertStatus, formatter, HTTP_STATUS, Routes } from "@/lib"

import * as classes from "./IhssAssignmentBoard.css"
import { periodRangeLabel } from "./periodTypes"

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
	remainingAuthorized?: number
	maxHours?: number
	usedOutsidePeriod?: number
	periodWeeks?: number
	bucketMode?: string
}

type WeeklyPreviewResponse = {
	hours: Record<string, number>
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
	remainingAuthorized = 0,
	maxHours = remainingAuthorized,
	usedOutsidePeriod = 0,
	periodWeeks,
	bucketMode = "total",
}: IhssAssignmentBoardProps) {
	const { t } = useTranslation()
	const periodRange = periodRangeLabel(periodDates)
	const [rows, setRows] = useState(assignmentRows)
	const [weeksToApply, setWeeksToApply] = useState(periodWeeks && periodWeeks > 0 ? periodWeeks : 1)
	const [processing, setProcessing] = useState(false)
	const authorized = authorizedHours ?? rows[0]?.authorized_hours ?? 0
	const showBuckets = bucketMode === "overnight_day"

	const assignedHours = useMemo(
		() => rows.reduce((total, row) => total + row.hours, 0),
		[rows],
	)

	const liveRemaining = Math.max(maxHours - assignedHours, 0)
	const monthUsed = usedOutsidePeriod + assignedHours
	const overAuthorized = assignedHours > maxHours
	const overWorked = rows.some(row => row.hours > (row.worked_hours ?? 0) && (row.worked_hours ?? 0) >= 0)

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
		setRows(current => current.map(row => ({
			...row,
			hours: Math.min(row.suggested_hours ?? 0, row.worked_hours ?? 0),
		})))
	}

	const handleApplyWeekly = async () => {
		setProcessing(true)
		try {
			const response = await axios.post<WeeklyPreviewResponse>(
				Routes.ihssClientPreviewPeriod(payPeriodSlug, clientSlug),
				{
					weeks: weeksToApply,
					weekly_hours: Object.fromEntries(rows.map(row => [row.employee_id, row.weekly_hours ?? 0])),
				},
			)
			assertStatus(response, HTTP_STATUS.OK)
			const fitted = response.data.hours
			setRows(current => current.map(row => ({
				...row,
				hours: fitted[row.employee_id] ?? 0,
			})))
		} finally {
			setProcessing(false)
		}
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
					</Box>
				</Section>

				<IhssAuthorizationPanel
					showPeriodUsed
					rows={ [{
						clientId,
						clientName,
						authorized,
						used: monthUsed,
						remaining: liveRemaining,
						periodUsed: assignedHours,
						unmet: overAuthorized ? 1 : 0,
					}] }
				/>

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
								<Button variant="light" onClick={ handleApplyWeekly } loading={ processing }>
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
