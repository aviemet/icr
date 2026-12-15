import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import {
	Group,
	Link,
	Presence,
	Section,
	Table,
	Text,
} from "@/components"
import {
	CountChip,
	DefinitionItem,
	DefinitionList,
	MetricTile,
} from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"

import { PeriodShell } from "./PeriodShell"
import { type FinalizeBlockedReason } from "./periodTypes"

export interface IhssClientSummary {
	client_id: string
	client_slug: string
	client_name: string
	attendant_count: number
	worked_hours: number
	assigned_hours: number
	authorized_hours?: number | null
	remaining_hours: number
	can_edit: boolean
	over_authorized: boolean
}

export interface IhssOverviewBoardProps {
	payPeriodSlug: string
	periodDates: [string, string]
	runStatus: string
	finalized: boolean
	clientSummaries: IhssClientSummary[]
	calculationInvalidated?: boolean
	canCalculate?: boolean
	canFinalize?: boolean
	canExport?: boolean
	finalizeBlockedReason?: FinalizeBlockedReason
	approvedCount?: number
	totalCount?: number
	finalizedAt?: string | null
}

export function IhssOverviewBoard({
	payPeriodSlug,
	periodDates,
	runStatus,
	finalized,
	clientSummaries,
	calculationInvalidated = false,
	canCalculate = false,
	canFinalize = false,
	canExport = false,
	finalizeBlockedReason = null,
	approvedCount,
	totalCount,
	finalizedAt,
}: IhssOverviewBoardProps) {
	const { t } = useTranslation()

	const metrics = useMemo(() => {
		const hoursAssigned = clientSummaries.reduce((total, row) => total + row.assigned_hours, 0)
		const needingHours = clientSummaries.filter(row => (
			row.can_edit && row.assigned_hours <= 0
		)).length
		const overBudget = clientSummaries.filter(row => row.over_authorized).length

		return {
			clientCount: clientSummaries.length,
			hoursAssigned,
			needingHours,
			overBudget,
		}
	}, [clientSummaries])

	return (
		<PeriodShell
			payPeriodSlug={ payPeriodSlug }
			periodDates={ periodDates }
			runStatus={ runStatus }
			activeTab="ihss"
			canViewEmployees
			canViewIhss
			calculationInvalidated={ calculationInvalidated }
			canCalculate={ canCalculate }
			canFinalize={ canFinalize }
			canExport={ canExport }
			finalizeBlockedReason={ finalizeBlockedReason }
			approvedCount={ approvedCount }
			totalCount={ totalCount }
			finalizedAt={ finalized ? finalizedAt : null }
		>
			<span className={ classes.subtitle }>
				{ t("views.pay_periods.ihss.help") }
			</span>

			<MetricTile title={ t("views.pay_periods.ihss.tiles.title") }>
				<DefinitionList>
					<DefinitionItem
						label={ t("views.pay_periods.ihss.tiles.clients") }
						value={ metrics.clientCount }
					/>
					<DefinitionItem
						label={ t("views.pay_periods.ihss.tiles.hours_assigned") }
						value={ formatter.number.decimal(metrics.hoursAssigned, 2) }
					/>
					<DefinitionItem
						label={ t("views.pay_periods.ihss.tiles.needing_hours") }
						value={ (
							<CountChip value={ metrics.needingHours } alert={ metrics.needingHours > 0 } />
						) }
					/>
					<DefinitionItem
						label={ t("views.pay_periods.ihss.tiles.over_budget") }
						value={ (
							<CountChip value={ metrics.overBudget } alert={ metrics.overBudget > 0 } />
						) }
					/>
				</DefinitionList>
			</MetricTile>

			<Section variant="panel" className={ classes.panel }>
				<Table
					data={ clientSummaries }
					emptyMessage={ (
						<Text size="sm" c="dimmed">{ t("views.pay_periods.ihss.empty") }</Text>
					) }
				>
					<Table.Head>
						<Table.Row>
							<Table.HeadCell>{ t("views.pay_periods.ihss.client") }</Table.HeadCell>
							<Table.HeadCell>{ t("views.pay_periods.ihss.attendants") }</Table.HeadCell>
							<Table.HeadCell>{ t("views.pay_periods.ihss.worked") }</Table.HeadCell>
							<Table.HeadCell>{ t("views.pay_periods.ihss.assigned") }</Table.HeadCell>
							<Table.HeadCell>{ t("views.pay_periods.ihss.authorized") }</Table.HeadCell>
							<Table.HeadCell>{ t("views.pay_periods.ihss.remaining") }</Table.HeadCell>
						</Table.Row>
					</Table.Head>
					<Table.Body>
						<Table.RowIterator>
							{ (row: IhssClientSummary) => (
								<Table.Row key={ row.client_id }>
									<Table.Cell>
										{ row.can_edit
											? (
												<Link href={ Routes.ihssClientPeriod(payPeriodSlug, row.client_slug) }>
													<Presence>{ row.client_name }</Presence>
												</Link>
											)
											: (
												<Group gap={ 8 } wrap="nowrap">
													<Text size="sm"><Presence>{ row.client_name }</Presence></Text>
													<Text size="xs" c="dimmed">
														{ t("views.pay_periods.ihss.no_authorization") }
													</Text>
												</Group>
											) }
									</Table.Cell>
									<Table.Cell>
										<Text size="sm">{ row.attendant_count }</Text>
									</Table.Cell>
									<Table.Cell>
										<Text size="sm">{ formatter.number.decimal(row.worked_hours, 2) }</Text>
									</Table.Cell>
									<Table.Cell>
										<Text size="sm">{ formatter.number.decimal(row.assigned_hours, 2) }</Text>
									</Table.Cell>
									<Table.Cell>
										<Text size="sm">
											{ typeof row.authorized_hours === "number"
												? formatter.number.decimal(row.authorized_hours, 2)
												: <Presence>{ null }</Presence> }
										</Text>
									</Table.Cell>
									<Table.Cell>
										<Text size="sm">{ formatter.number.decimal(row.remaining_hours, 2) }</Text>
									</Table.Cell>
								</Table.Row>
							) }
						</Table.RowIterator>
					</Table.Body>
				</Table>
			</Section>
		</PeriodShell>
	)
}
