import { router } from "@inertiajs/react"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import {
	Box,
	Button,
	Group,
	Link,
	Presence,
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
import { formatter, Routes } from "@/lib"

import * as classes from "./Board.css"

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
	assignmentRows: IhssAssignmentRow[]
	monthUsage?: IhssMonthUsage
	periodHoursByClient?: Record<string, number>
	months?: string[]
}

export function IhssAssignmentBoard({
	payPeriodSlug,
	periodDates,
	finalized,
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

	const assignedByClient = useMemo(() => {
		const totals = new Map<string, number>()
		for(const row of rows) {
			totals.set(row.client_id, (totals.get(row.client_id) ?? 0) + row.hours)
		}
		return totals
	}, [rows])

	const clientSummaries = useMemo(() => {
		const seen = new Map<string, { id: string, name: string, authorized: number | null | undefined }>()
		for(const row of rows) {
			if(seen.has(row.client_id)) continue
			seen.set(row.client_id, {
				id: row.client_id,
				name: row.client_name,
				authorized: row.authorized_hours,
			})
		}
		return [...seen.values()]
	}, [rows])

	const usedOutsidePeriod = (clientId: string) => {
		const budget = budgetForClient(monthUsage, clientId, monthKey)
		return Math.max((budget?.used ?? 0) - (periodHoursByClient[clientId] ?? 0), 0)
	}

	const overAuthorizedClients = clientSummaries.filter(client => {
		const authorized = client.authorized ?? 0
		const remaining = Math.max(authorized - usedOutsidePeriod(client.id), 0)
		const assigned = assignedByClient.get(client.id) ?? 0
		return authorized <= 0 ? assigned > 0 : assigned > remaining
	})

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
		if(overAuthorizedClients.length > 0) return

		setProcessing(true)
		router.patch(
			Routes.ihssPeriod(payPeriodSlug),
			{
				assignments: rows.map(row => ({
					employee_id: row.employee_id,
					client_id: row.client_id,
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

						<Title order={ 2 }>{ t("views.pay_periods.ihss.title") }</Title>
						{ periodRange && (
							<span className={ classes.subtitle }>{ periodRange }</span>
						) }

						<span className={ classes.subtitle }>
							{ t("views.pay_periods.ihss.help") }
						</span>

						{ overAuthorizedClients.length > 0 && (
							<Text size="sm" c="red" mt="xs">
								{ t("views.pay_periods.ihss.over_authorized") }
							</Text>
						) }

					</Box>
				</Section>

				{ clientSummaries.length > 0 && (
					<Box className={ classes.tileRow }>
						{ clientSummaries.map(client => {
							const assigned = assignedByClient.get(client.id) ?? 0
							const outside = usedOutsidePeriod(client.id)
							const liveRemaining = Math.max((client.authorized ?? 0) - outside - assigned, 0)

							return (
								<Box key={ client.id }>
									<IhssBudgetSummary
										label={ client.name }
										budget={ {
											authorized: client.authorized,
											used: outside + assigned,
											remaining: liveRemaining,
										} }
										periodUsed={ assigned }
									/>
								</Box>
							)
						}) }
					</Box>
				) }

				<Section variant="panel" className={ classes.panel }>
					<Table
						data={ rows }
						emptyMessage={ (
							<Text size="sm" c="dimmed">{ t("views.pay_periods.ihss.empty") }</Text>
						) }
					>
						<Table.Head>
							<Table.Row>
								<Table.HeadCell>{ t("views.pay_periods.ihss.employee") }</Table.HeadCell>
								<Table.HeadCell>{ t("views.pay_periods.ihss.client") }</Table.HeadCell>
								<Table.HeadCell>{ t("views.pay_periods.ihss.worked") }</Table.HeadCell>
								<Table.HeadCell>{ t("views.pay_periods.ihss.authorized") }</Table.HeadCell>
								<Table.HeadCell>{ t("views.pay_periods.ihss.hours") }</Table.HeadCell>
							</Table.Row>
						</Table.Head>
						<Table.Body>
							<Table.RowIterator>
								{ (row: IhssAssignmentRow, index) => {
									const authorized = row.authorized_hours ?? 0
									const noAuth = authorized <= 0
									const worked = row.worked_hours ?? 0
									const overWorked = row.hours > worked && worked > 0
									const maxHours = noAuth
										? 0
										: Math.max(authorized - usedOutsidePeriod(row.client_id), 0)

									return (
										<Table.Row key={ `${row.employee_id}:${row.client_id}` }>

											<Table.Cell>
												<Text size="sm">{ row.employee_name }</Text>
											</Table.Cell>

											<Table.Cell>
												<Text size="sm">{ row.client_name }</Text>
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
												<Text size="sm"><Presence>{ row.authorized_hours }</Presence></Text>
											</Table.Cell>

											<Table.Cell>
												{ finalized
													? (
														<Text size="sm">{ formatter.number.decimal(row.hours, 2) }</Text>
													)
													: (
														<NumberInput
															name={ `ihss_hours_${row.employee_id}_${row.client_id}` }
															label=""
															value={ row.hours }
															onChange={ (value) => updateHours(index, value ?? 0) }
															decimalScale={ 2 }
															min={ 0 }
															max={ maxHours }
															disabled={ noAuth }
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
								disabled={ overAuthorizedClients.length > 0 }
							>
								{ t("views.pay_periods.ihss.save") }
							</Button>
						</Group>
					) }

				</Section>

				<Group>
					<Link
						as="button"
						href={ Routes.period(payPeriodSlug) }
						variant="default"
						leftSection={ <PreviousIcon size={ 16 } /> }
					>
						{ t("views.pay_periods.ihss.back") }
					</Link>
				</Group>

			</Box>
		</Box>
	)
}
