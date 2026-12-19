import { useTranslation } from "react-i18next"

import { Avatar, Link, ScheduleButton, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { employeeStatusPath } from "@/domains/Employees/employeeRecordPaths"
import { employeeStatusBadgeColors } from "@/domains/Employees/employeeStatusBadgeColor"
import { type RequirementFulfillmentsPayload } from "@/domains/Employees/Requirements"
import { RecordShowShell, StatusBadge } from "@/features"
import { initials, Routes } from "@/lib"

import Assignments from "./Assignments"
import Contacts from "./Contacts"
import Credentials from "./Credentials"
import Documents from "./Documents"
import Hiring from "./Hiring"
import Overview from "./Overview"
import Profile from "./Profile"
import Requirements from "./Requirements"
import TimeOff from "./TimeOff"
import Trainings from "./Trainings"

export interface ShowEmployeeProps {
	employee: Schema.EmployeesShow
	can_update?: boolean
	can_invite_login?: boolean
	can_complete_trainings?: boolean
	training_options?: Schema.EmployeeTrainingsOptions[]
	requirement_fulfillments?: RequirementFulfillmentsPayload
	matching_tag_options?: Schema.MatchingTagsOptions[]
	can_view_time_off?: boolean
	time_off_requests?: Schema.TimeOffRequestsIndex[]
	can_approve_time_off?: boolean
	can_create_time_off?: boolean
	can_record_time_off?: boolean
	current_employee_id?: string
}

const emptyFulfillments: RequirementFulfillmentsPayload = {
	requirements: [],
	met_count: 0,
	unmet_count: 0,
	total_count: 0,
}

const ShowEmployee = ({
	employee,
	can_update = false,
	can_invite_login = false,
	can_complete_trainings = false,
	training_options = [],
	requirement_fulfillments = emptyFulfillments,
	matching_tag_options = [],
	can_view_time_off = false,
	time_off_requests = [],
	can_approve_time_off = false,
	can_create_time_off = false,
	can_record_time_off = false,
	current_employee_id,
}: ShowEmployeeProps) => {
	const { t } = useTranslation()
	const title = employee?.person?.name || t("views.employees.show.title")
	const employeeStatus = employee?.status
	const statusLabel = employeeStatus
		? t(`views.employees.table.statuses.${employeeStatus}`, { defaultValue: employeeStatus })
		: ""

	return (
		<RecordShowShell
			title={ title }
			breadcrumbs={ [
				{ title: t("views.employees.index.title"), href: Routes.employees() },
				{ title, href: Routes.employee(employee.slug) },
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
					{ employee.job_title && (
						<Text size="sm" c="dimmed" component="span">
							{ t("views.employees.show.overview.job_title") }: { String(employee.job_title.name) }
						</Text>
					) }
					{ employeeStatus === "terminated" && employee.inactive_at && (
						<Text size="sm" c="dimmed" component="span">
							{ t("views.employees.show.overview.end_date") }:{ " " }
							<DateTimeFormatter>{ employee.inactive_at }</DateTimeFormatter>
						</Text>
					) }
				</>
			) }
			actions={ (
				<>
					{ employeeStatus === "employed" && (
						<ScheduleButton href={ Routes.scheduleEmployee(employee.slug) } appearance="button" />
					) }
					{ can_update && (
						<Link href={ employeeStatusPath(employee) } as="button" buttonProps={ { variant: "light", size: "sm" } }>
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
							can_invite_login={ can_invite_login }
							requirement_fulfillments={ requirement_fulfillments }
						/>
					),
				},
				{ id: "profile", label: t("views.employees.show.tabs.profile"), panel: <Profile employee={ employee } matching_tag_options={ matching_tag_options } /> },
				{ id: "contacts", label: t("views.employees.show.tabs.contacts"), panel: <Contacts employee={ employee } /> },
				{ id: "credentials", label: t("views.employees.show.tabs.credentials"), panel: <Credentials employee={ employee } /> },
				{ id: "assignments", label: t("views.employees.show.tabs.assignments"), panel: <Assignments employee={ employee } /> },
				{
					id: "trainings",
					label: t("views.employees.show.tabs.trainings"),
					panel: (
						<Trainings
							employee={ employee }
							training_options={ training_options }
							can_complete_trainings={ can_complete_trainings }
						/>
					),
				},
				{
					id: "requirements",
					label: t("views.employees.show.tabs.requirements"),
					panel: <Requirements fulfillments={ requirement_fulfillments } />,
				},
				...(can_view_time_off
					? [{
						id: "time_off",
						label: t("views.employees.show.tabs.time_off"),
						panel: (
							<TimeOff
								employee={ employee }
								time_off_requests={ time_off_requests }
								can_approve_time_off={ can_approve_time_off }
								can_create_time_off={ can_create_time_off }
								can_record_time_off={ can_record_time_off }
								current_employee_id={ current_employee_id }
							/>
						),
					}]
					: []),
				{ id: "hiring", label: t("views.employees.show.tabs.hiring"), panel: <Hiring employee={ employee } /> },
				{ id: "documents", label: t("views.employees.show.tabs.documents"), panel: <Documents employee={ employee } /> },
			] }
		/>
	)
}

export default ShowEmployee
