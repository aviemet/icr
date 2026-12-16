import { useTranslation } from "react-i18next"

import { Avatar, Link, Presence, Text } from "@/components"
import { employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"
import { employeeStatusBadgeColors } from "@/domains/Employees/employeeStatusBadgeColor"
import { type RequirementFulfillmentsPayload } from "@/domains/Employees/Requirements"
import { RecordShowShell, StatusBadge } from "@/features"
import { initials, Routes } from "@/lib"

import Contacts from "./Contacts"
import Credentials from "./Credentials"
import Documents from "./Documents"
import Hiring from "./Hiring"
import Overview from "./Overview"
import Profile from "./Profile"
import Requirements from "./Requirements"

export interface ShowApplicantProps {
	employee: Schema.EmployeesApplicantShow
	can_update?: boolean
	requirement_fulfillments?: RequirementFulfillmentsPayload
	pipeline_stage_options?: Schema.EmployeePipelineStagesOptions[]
	pipeline_owner_options?: Schema.EmployeesOptions[]
}

const emptyFulfillments: RequirementFulfillmentsPayload = {
	requirements: [],
	met_count: 0,
	unmet_count: 0,
	total_count: 0,
}

const ShowApplicant = ({
	employee,
	can_update = false,
	requirement_fulfillments = emptyFulfillments,
	pipeline_stage_options = [],
	pipeline_owner_options = [],
}: ShowApplicantProps) => {
	const { t } = useTranslation()
	const title = employee?.person?.name || t("views.applicants.show.title")
	const employeeStatus = employee?.status
	const statusLabel = employeeStatus
		? t(`views.employees.table.statuses.${employeeStatus}`, { defaultValue: employeeStatus })
		: ""
	const desiredTitle = employee.desired_job_title?.name

	return (
		<RecordShowShell
			title={ title }
			breadcrumbs={ [
				{ title: t("views.applicants.index.title"), href: Routes.applicants() },
				{ title, href: Routes.applicant(employee.slug) },
			] }
			avatar={ (
				<Avatar radius="xl" size={ 44 } color={ employee.color || "brand" }>
					{ initials(title) ?? "?" }
				</Avatar>
			) }
			badge={ employeeStatus
				? (
					<StatusBadge
						status={ employeeStatus }
						colors={ employeeStatusBadgeColors }
						label={ statusLabel }
					/>
				)
				: undefined }
			meta={ (
				<>
					{ desiredTitle && (
						<Text size="sm" c="dimmed" component="span">
							{ t("views.applicants.show.desired_job_title") }: { String(desiredTitle) }
						</Text>
					) }
					{ employee.application_source && (
						<Text size="sm" c="dimmed" component="span">
							{ t("views.applicants.show.source") }: <Presence>{ employee.application_source }</Presence>
						</Text>
					) }
				</>
			) }
			actions={ (
				<>
					{ can_update && (
						<Link
							href={ employeeStatusPath(employee) }
							as="button"
							buttonProps={ { variant: "light", size: "sm" } }
						>
							{ t("views.employees.show.change_status") }
						</Link>
					) }
				</>
			) }
			tabs={ [
				{
					id: "overview",
					label: t("views.employees.show.tabs.overview"),
					panel: (
						<Overview
							employee={ employee }
							requirement_fulfillments={ requirement_fulfillments }
							pipeline_stage_options={ pipeline_stage_options }
							pipeline_owner_options={ pipeline_owner_options }
						/>
					),
				},
				{ id: "profile", label: t("views.employees.show.tabs.profile"), panel: <Profile employee={ employee } /> },
				{ id: "contacts", label: t("views.employees.show.tabs.contacts"), panel: <Contacts employee={ employee } /> },
				{ id: "hiring", label: t("views.employees.show.tabs.hiring"), panel: <Hiring employee={ employee } /> },
				{ id: "credentials", label: t("views.employees.show.tabs.credentials"), panel: <Credentials employee={ employee } /> },
				{
					id: "requirements",
					label: t("views.employees.show.tabs.requirements"),
					panel: <Requirements fulfillments={ requirement_fulfillments } />,
				},
				{ id: "documents", label: t("views.employees.show.tabs.documents"), panel: <Documents employee={ employee } /> },
			] }
		/>
	)
}

export default ShowApplicant
