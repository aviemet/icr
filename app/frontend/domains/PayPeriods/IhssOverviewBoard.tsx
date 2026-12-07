import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import {
	Badge,
	Box,
	Group,
	Link,
	Presence,
	Section,
	Table,
	Text,
	Title,
} from "@/components"
import { ClientIcon, ClockIcon, CoinsIcon, PreviousIcon } from "@/components/Icons"
import {
	CountChip,
	MetricLine,
	MetricTile,
	MetricValue,
} from "@/features"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"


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
	finalized: boolean
	clientSummaries: IhssClientSummary[]
}

export function IhssOverviewBoard({
	payPeriodSlug,
	periodDates,
	finalized,
	clientSummaries,
}: IhssOverviewBoardProps) {
	const { t } = useTranslation()
	const [periodStart, periodEnd] = periodDates
	const periodRange = periodStart && periodEnd ? formatter.datetime.range(periodStart, periodEnd) : ""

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
		<Box className={ classes.viewport }>
			<Box className={ classes.board }>
				<Section variant="panel" className={ classes.chrome }>
					<Box className={ classes.identity }>
						<Group gap="sm" wrap="wrap" align="center">
							<Title order={ 2 }>{ t("views.pay_periods.ihss.title") }</Title>
							<Badge variant="light" color={ finalized ? "gray" : "blue" }>
								{ finalized
									? t("views.pay_periods.index.workflow.closed")
									: t("views.pay_periods.index.workflow.pending") }
							</Badge>
						</Group>
						{ periodRange && (
							<span className={ classes.subtitle }>{ periodRange }</span>
						) }
						<span className={ classes.subtitle }>
							{ t("views.pay_periods.ihss.help") }
						</span>
					</Box>
				</Section>

				<Box className={ classes.tileRow }>
					<MetricTile
						title={ t("views.pay_periods.ihss.tiles.clients") }
						icon={ <ClientIcon size={ 16 } /> }
					>
						<MetricValue label={ t("views.pay_periods.ihss.tiles.clients") }>
							{ metrics.clientCount }
						</MetricValue>
					</MetricTile>

					<MetricTile
						title={ t("views.pay_periods.ihss.tiles.hours_assigned") }
						icon={ <CoinsIcon size={ 16 } /> }
					>
						<MetricValue label={ t("views.pay_periods.ihss.assigned") }>
							{ formatter.number.decimal(metrics.hoursAssigned, 2) }
						</MetricValue>
					</MetricTile>

					<MetricTile
						title={ t("views.pay_periods.ihss.tiles.needing_hours") }
						tone={ metrics.needingHours > 0 ? "alert" : "default" }
						icon={ <ClockIcon size={ 16 } /> }
					>
						<MetricValue label={ t("views.pay_periods.ihss.tiles.needing_hours") }>
							<CountChip value={ metrics.needingHours } alert={ metrics.needingHours > 0 } />
						</MetricValue>
						<MetricLine
							label={ t("views.pay_periods.ihss.tiles.over_budget") }
							value={ (
								<CountChip value={ metrics.overBudget } alert={ metrics.overBudget > 0 } />
							) }
						/>
					</MetricTile>
				</Box>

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
											<Text size="sm"><Presence>{ row.authorized_hours }</Presence></Text>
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
