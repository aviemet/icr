import { useTranslation } from "react-i18next"

import { Box, Link, LinkListItem, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { CalendarIcon, CheckIcon, UserGroupIcon, WarningTriangleIcon } from "@/components/Icons"
import { employeeShowPath } from "@/domains/Employees/employeeRecordPaths"
import { FormerEmployeeBanner } from "@/domains/Employees/FormerEmployeeBanner"
import { IneligibleForHireBanner } from "@/domains/Employees/IneligibleForHireBanner"
import { PendingTerminationBanner } from "@/domains/Employees/PendingTermination"
import { type RequirementFulfillmentsPayload } from "@/domains/Employees/Requirements"
import {
	BoardActionGrid,
	BoardActionTile,
	CountChip,
	MetricLine,
	MetricTile,
	RecordRow,
	TeamMemberList,
	TeamMemberRow,
} from "@/features"
import * as boardPrimitives from "@/features/RecordShow/BoardPrimitives.css"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import * as classes from "./Overview.css"

interface EmployeeOverviewProps {
	employee: Schema.EmployeesShow
	canInviteLogin?: boolean
	requirementFulfillments?: RequirementFulfillmentsPayload
}

export function EmployeeOverview({
	employee,
	canInviteLogin = false,
	requirementFulfillments,
}: EmployeeOverviewProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const unmetRequirementsCount = requirementFulfillments?.unmet_count ?? 0
	const alertCount = employee.incomplete_trainings_count
		+ employee.expiring_credentials_count
		+ employee.expiring_clearances_count
		+ unmetRequirementsCount
	const alertTone = alertCount > 0 ? "alert" : "default"
	const assignmentsPath = `${employeeShowPath(employee)}?tab=assignments`

	return (
		<Box className={ boardPrimitives.board }>
			<FormerEmployeeBanner
				status={ employee.status }
				inactiveAt={ employee.inactive_at }
				terminationReason={ employee.termination_reason }
			/>
			<IneligibleForHireBanner
				eligibleForHire={ employee.eligible_for_hire }
				reason={ employee.ineligibility_reason }
			/>
			<PendingTerminationBanner employee={ employee } canCancel={ canUpdate } />

			<Box className={ boardPrimitives.tileRow }>
				<MetricTile
					title={ t("views.employees.show.overview.assignments") }
					icon={ <UserGroupIcon size={ 16 } /> }
				>
					<TeamMemberList>
						{ employee.primary_manager
							? (
								<TeamMemberRow
									name={ employee.primary_manager.person.name }
									role={ t("views.employees.show.overview.manager") }
									avatarColor="brand"
									href={ Routes.employee(employee.primary_manager.slug) }
								/>
							)
							: (
								<LinkListItem href={ assignmentsPath } layout="split">
									<Text>{ t("views.employees.show.overview.manager") }</Text>
									<Text size="sm" c="dimmed" component="span">{ t("views.employees.show.overview.none") }</Text>
								</LinkListItem>
							) }
						<LinkListItem href={ assignmentsPath } layout="split">
							<Text>{ t("views.employees.show.overview.assigned_clients") }</Text>
							<CountChip value={ employee.assigned_clients_count } />
						</LinkListItem>
					</TeamMemberList>
				</MetricTile>

				<MetricTile
					title={ t("views.employees.show.overview.alerts") }
					tone={ alertTone }
					icon={ <WarningTriangleIcon size={ 16 } /> }
				>
					<MetricLine
						label={ t("views.employees.show.overview.incomplete_trainings") }
						value={ (
							<CountChip
								value={ employee.incomplete_trainings_count }
								alert={ employee.incomplete_trainings_count > 0 }
							/>
						) }
					/>
					<MetricLine
						label={ t("views.employees.show.overview.unmet_requirements") }
						value={ (
							<CountChip
								value={ unmetRequirementsCount }
								alert={ unmetRequirementsCount > 0 }
							/>
						) }
					/>
					<MetricLine
						label={ t("views.employees.show.overview.expiring_credentials") }
						value={ (
							<CountChip
								value={ employee.expiring_credentials_count }
								alert={ employee.expiring_credentials_count > 0 }
							/>
						) }
					/>
					<MetricLine
						label={ t("views.employees.show.overview.expiring_clearances") }
						value={ (
							<CountChip
								value={ employee.expiring_clearances_count }
								alert={ employee.expiring_clearances_count > 0 }
							/>
						) }
					/>
					<MetricLine
						label={ t("views.employees.show.overview.emergency_contacts") }
						value={ <CountChip value={ employee.emergency_contacts_count } /> }
					/>
				</MetricTile>

				<MetricTile
					title={ t("views.employees.show.overview.quick_links") }
					icon={ <CalendarIcon size={ 16 } /> }
				>
					<BoardActionGrid>
						{ employee.status === "employed" && employee.current_pay_period_slug && (
							<BoardActionTile
								href={ Routes.periodEmployeeReview(employee.current_pay_period_slug, employee.slug) }
								title={ t("views.employees.show.overview.payroll_review") }
								hint={ t("views.employees.show.overview.hints.payroll_review") }
							/>
						) }
						{ canInviteLogin && !employee.person?.user_id && employee.person?.slug && (
							<BoardActionTile
								href={ Routes.settingsPerson(employee.person.slug) }
								title={ t("views.employees.show.overview.invite_login") }
								hint={ t("views.employees.show.overview.hints.invite_login") }
							/>
						) }

					</BoardActionGrid>
				</MetricTile>
			</Box>

			{ employee.interviews.length > 0 && (
				<MetricTile
					title={ t("views.employees.show.overview.recent_interviews") }
					icon={ <CheckIcon size={ 16 } /> }
				>
					<Box className={ classes.interviewList }>
						{ employee.interviews.slice(0, 5).map(interview => (
							<RecordRow
								key={ interview.id }
								title={ interview.scheduled_at
									? <DateTimeFormatter>{ interview.scheduled_at }</DateTimeFormatter>
									: "-" }
								actions={ (
									<Link href={ Routes.interview(interview.id) }>
										{ t("views.employees.show.overview.view_interview") }
									</Link>
								) }
							/>
						)) }
					</Box>
				</MetricTile>
			) }
		</Box>
	)
}
