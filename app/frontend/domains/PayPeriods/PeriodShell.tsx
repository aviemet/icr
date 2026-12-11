import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import {
	Badge,
	Box,
	Group,
	Link,
	Section,
	Tabs,
	Title,
} from "@/components"
import { PreviousIcon } from "@/components/Icons"
import * as classes from "@/features/RecordShow/BoardPrimitives.css"
import { formatter, Routes } from "@/lib"

import { PeriodNextStep } from "./PeriodNextStep"
import {
	periodLifecycleLabel,
	periodNextActionKey,
	type PeriodViewerRole,
} from "./workflow"

export type PeriodShellTab = "employees" | "clients" | "ihss"

type FinalizeBlockedReason =
	| "already_finalized"
	| "before_period_end"
	| "pending_approvals"
	| "not_calculated"
	| null

export interface PeriodShellProps {
	payPeriodSlug: string
	periodDates: [string, string]
	runStatus: string
	activeTab: PeriodShellTab
	canViewEmployees: boolean
	canViewIhss?: boolean
	calculationInvalidated?: boolean
	canCalculate?: boolean
	canFinalize?: boolean
	canExport?: boolean
	finalizeBlockedReason?: FinalizeBlockedReason
	approvedCount?: number
	totalCount?: number
	finalizedAt?: string | null
	payrollDueDateLabel?: string | null
	children: React.ReactNode
}

export function PeriodShell({
	payPeriodSlug,
	periodDates,
	runStatus,
	activeTab,
	canViewEmployees,
	canViewIhss = false,
	calculationInvalidated = false,
	canCalculate = false,
	canFinalize = false,
	canExport = false,
	finalizeBlockedReason = null,
	approvedCount,
	totalCount,
	finalizedAt,
	payrollDueDateLabel,
	children,
}: PeriodShellProps) {
	const { t } = useTranslation()
	const [periodStart, periodEnd] = periodDates
	const periodRange = periodStart && periodEnd ? formatter.datetime.range(periodStart, periodEnd) : ""
	const role: PeriodViewerRole = canViewEmployees ? "director" : "facilitator"
	const nextActionKey = periodNextActionKey(runStatus, role, calculationInvalidated)
	const lifecycleLabel = periodLifecycleLabel(runStatus, t)
	const showApprovedProgress = typeof approvedCount === "number" && typeof totalCount === "number"

	const visitTab = (value: string | null) => {
		if(!value || value === activeTab) return
		if(value === "employees") {
			router.visit(Routes.period(payPeriodSlug))
			return
		}
		if(value === "clients") {
			router.visit(Routes.clientsPeriod(payPeriodSlug))
			return
		}
		if(value === "ihss") {
			router.visit(Routes.ihssPeriod(payPeriodSlug))
		}
	}

	return (
		<Box className={ classes.viewport }>
			<Box className={ classes.board }>
				<Section variant="panel" className={ classes.chrome }>
					<Box className={ classes.identity }>
						<Group gap="sm" wrap="wrap" align="center">
							<Title order={ 2 }>{ periodRange || t("views.pay_periods.show.title") }</Title>
							<Badge variant="light" color={ runStatus === "finalized" ? "gray" : "blue" }>
								{ lifecycleLabel }
							</Badge>
						</Group>
						<span className={ classes.subtitle }>{ t(nextActionKey) }</span>
						{ showApprovedProgress && (
							<span className={ classes.subtitle }>
								{ t("views.pay_periods.show.approved_progress", {
									approved: approvedCount,
									total: totalCount,
								}) }
							</span>
						) }
						{ finalizedAt
							? (
								<span className={ classes.subtitle }>
									{ t("views.pay_periods.show.finalized_stamp", {
										date: formatter.datetime.dateShort(String(finalizedAt)),
									}) }
								</span>
							)
							: payrollDueDateLabel
								? (
									<span className={ classes.subtitle }>{ payrollDueDateLabel }</span>
								)
								: null }
					</Box>
					<PeriodNextStep
						payPeriodSlug={ payPeriodSlug }
						runStatus={ runStatus }
						canCalculate={ canCalculate }
						canFinalize={ canFinalize }
						canExport={ canExport }
						finalizeBlockedReason={ finalizeBlockedReason }
					/>
				</Section>

				<Tabs value={ activeTab } onChange={ visitTab }>
					<Tabs.List>
						{ canViewEmployees && (
							<Tabs.Tab value="employees">
								{ t("views.pay_periods.show.employees_tab") }
							</Tabs.Tab>
						) }
						<Tabs.Tab value="clients">
							{ t("views.pay_periods.show.clients_tab") }
						</Tabs.Tab>
						{ canViewIhss && (
							<Tabs.Tab value="ihss">
								{ t("views.pay_periods.show.ihss_tab") }
							</Tabs.Tab>
						) }
					</Tabs.List>
				</Tabs>

				{ children }

				<Group>
					<Link
						as="button"
						href={ Routes.payrollPeriods() }
						variant="default"
						leftSection={ <PreviousIcon size={ 16 } /> }
					>
						{ t("views.pay_periods.show.back_to_payroll") }
					</Link>
				</Group>
			</Box>
		</Box>
	)
}
