import { router } from "@inertiajs/react"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Box,
	Button,
	Group,
	Link,
	Section,
	Table,
	Text,
	Title,
} from "@/components"
import { PreviousIcon } from "@/components/Icons"
import { NumberInput } from "@/components/Inputs"
import {
	budgetForClient,
	IhssBudgetSummary,
	type IhssMonthUsage,
} from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"


export interface IhssAssignmentRow {
	employee_id: string
	employee_name: string
	client_id: string
	client_name: string
	hours: number
	authorized_hours?: number | null
	worked_hours?: number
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
}: IhssAssignmentBoardProps) {
	const { t } = useTranslation()
	const [periodStart, periodEnd] = periodDates
	const periodRange = periodStart && periodEnd ? formatter.datetime.range(periodStart, periodEnd) : ""
	const [rows, setRows] = useState(assignmentRows)
	const [processing, setProcessing] = useState(false)
	const monthKey = months[0] ?? Object.keys(Object.values(monthUsage)[0] ?? {})[0]
	const authorized = authorizedHours ?? rows[0]?.authorized_hours ?? 0

	const assignedHours = useMemo(
		() => rows.reduce((total, row) => total + row.hours, 0),
		[rows],
	)

	const usedOutsidePeriod = Math.max(
		(budgetForClient(monthUsage, clientId, monthKey)?.used ?? 0) - (periodHoursByClient[clientId] ?? 0),
		0,
	)
	const liveRemaining = Math.max(authorized - usedOutsidePeriod - assignedHours, 0)
	const overAuthorized = authorized <= 0 ? assignedHours > 0 : assignedHours > Math.max(authorized - usedOutsidePeriod, 0)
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

	const handleSave = () => {
		if(overAuthorized) return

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
		<Box className={ classes.viewport }>
			<Box className={ classes.board }>
				<Section variant="panel" className={ classes.chrome }>
					<Box className={ classes.identity }>
						<Title order={ 2 }>{ clientName }</Title>
						{ periodRange && (
							<span className={ classes.subtitle }>{ periodRange }</span>
						) }
						<span className={ classes.subtitle }>
							{ t("views.pay_periods.ihss.client_help") }
						</span>
						{ overAuthorized && (
							<Text size="sm" c="red" mt="xs">
								{ t("views.pay_periods.ihss.over_authorized") }
							</Text>
						) }
						<IhssBudgetSummary
							budget={ {
								authorized,
								used: usedOutsidePeriod + assignedHours,
								remaining: liveRemaining,
							} }
							periodUsed={ assignedHours }
						/>
					</Box>
				</Section>

				<Section variant="panel" className={ classes.panel }>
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
								<Table.HeadCell>{ t("views.pay_periods.ihss.hours") }</Table.HeadCell>
							</Table.Row>
						</Table.Head>
						<Table.Body>
							<Table.RowIterator>
								{ (row: IhssAssignmentRow, index) => {
									const worked = row.worked_hours ?? 0
									const overWorked = row.hours > worked && worked > 0

									return (
										<Table.Row key={ row.employee_id }>
											<Table.Cell>
												<Text size="sm">{ row.employee_name }</Text>
											</Table.Cell>
											<Table.Cell>
												<Text size="sm" c={ overWorked ? "red" : undefined }>
													{ formatter.number.decimal(worked, 2) }
													{ overWorked && (
														<>
															{ " " }
															{ t("views.pay_periods.ihss.above_worked") }
														</>
													) }
												</Text>
											</Table.Cell>
											<Table.Cell>
												{ finalized
													? (
														<Text size="sm">{ formatter.number.decimal(row.hours, 2) }</Text>
													)
													: (
														<NumberInput
															name={ `ihss_hours_${row.employee_id}` }
															label=""
															value={ row.hours }
															onChange={ (value) => updateHours(index, value ?? 0) }
															decimalScale={ 2 }
															min={ 0 }
															max={ maxHours }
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
						<Group mt="md">
							<Button
								onClick={ handleSave }
								loading={ processing }
								disabled={ overAuthorized }
							>
								{ t("views.pay_periods.ihss.save") }
							</Button>
						</Group>
					) }
				</Section>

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
			</Box>
		</Box>
	)
}
