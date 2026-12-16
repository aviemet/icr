import { useTranslation } from "react-i18next"

import { Box, Link } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { CalendarIcon, CheckIcon, UserGroupIcon, WarningTriangleIcon } from "@/components/Icons"
import { employeeShowPath, employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"
import { IneligibleForHireBanner } from "@/domains/Employees/IneligibleForHireBanner"
import { type RequirementFulfillmentsPayload } from "@/domains/Employees/Requirements"
import {
	BoardActionGrid,
	BoardActionTile,
	CountChip,
	MetricLine,
	MetricTile,
	RecordRow,
} from "@/features"
import * as boardPrimitives from "@/features/RecordShow/BoardPrimitives.css"
import { Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import { PipelineProgressPanel } from "./PipelineProgressPanel"

interface ApplicantOverviewProps {
	employee: Schema.EmployeesApplicantShow
	requirementFulfillments?: RequirementFulfillmentsPayload
	pipelineStageOptions?: Schema.EmployeePipelineStagesOptions[]
	pipelineOwnerOptions?: Schema.EmployeesOptions[]
}

export function ApplicantOverview({
	employee,
	requirementFulfillments,
	pipelineStageOptions = [],
	pipelineOwnerOptions = [],
}: ApplicantOverviewProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const unmetRequirementsCount = requirementFulfillments?.unmet_count ?? 0
	const showPath = employeeShowPath(employee)
	const interviewsBySchedule = [...employee.interviews]
		.filter(interview => interview.scheduled_at)
		.sort((left, right) => String(left.scheduled_at).localeCompare(String(right.scheduled_at)))
	const openOffer = employee.offers.find(offer =>
		offer.status === "draft" || offer.status === "extended" || offer.status === "negotiating",
	)

	return (
		<Box className={ boardPrimitives.board }>
			<IneligibleForHireBanner
				eligibleForHire={ employee.eligible_for_hire }
				reason={ employee.ineligibility_reason }
			/>

			<PipelineProgressPanel
				employee={ employee }
				pipelineStageOptions={ pipelineStageOptions }
				pipelineOwnerOptions={ pipelineOwnerOptions }
				canUpdate={ canUpdate }
			/>

			<Box className={ boardPrimitives.tileRow }>
				<MetricTile
					title={ t("views.applicants.show.overview.pipeline") }
					icon={ <UserGroupIcon size={ 16 } /> }
				>
					<MetricLine
						label={ t("views.applicants.show.overview.stage") }
						value={ employee.pipeline_stage?.name ?? t("views.applicants.show.overview.none") }
					/>
					<MetricLine
						label={ t("views.applicants.show.overview.owner") }
						value={ employee.pipeline_owner?.person?.name ?? t("views.applicants.show.overview.none") }
					/>
					<MetricLine
						label={ t("views.applicants.show.overview.open_offer") }
						value={ openOffer
							? t(`views.employees.show.hiring.offer_statuses.${openOffer.status}`, { defaultValue: openOffer.status })
							: t("views.applicants.show.overview.none") }
					/>
				</MetricTile>

				<MetricTile
					title={ t("views.applicants.show.overview.alerts") }
					tone={ unmetRequirementsCount > 0 || employee.expiring_credentials_count > 0 ? "alert" : "default" }
					icon={ <WarningTriangleIcon size={ 16 } /> }
				>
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
						<BoardActionTile
							href={ `${showPath}?tab=hiring` }
							title={ t("views.employees.show.tabs.hiring") }
							hint={ t("views.applicants.show.overview.hints.hiring") }
						/>
						<BoardActionTile
							href={ `${showPath}?tab=requirements` }
							title={ t("views.employees.show.tabs.requirements") }
							hint={ t("views.employees.show.overview.hints.requirements") }
						/>
						<BoardActionTile
							href={ `${showPath}?tab=documents` }
							title={ t("views.employees.show.tabs.documents") }
							hint={ t("views.applicants.show.overview.hints.documents") }
						/>
						{ canUpdate && (
							<BoardActionTile
								href={ employeeStatusPath(employee) }
								title={ t("views.employees.show.change_status") }
								hint={ t("views.employees.show.overview.hints.change_status") }
							/>
						) }
					</BoardActionGrid>
				</MetricTile>
			</Box>

			{ interviewsBySchedule.length > 0 && (
				<MetricTile
					title={ t("views.applicants.show.overview.interviews") }
					icon={ <CheckIcon size={ 16 } /> }
				>
					{ interviewsBySchedule.slice(0, 5).map(interview => (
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
				</MetricTile>
			) }
		</Box>
	)
}
