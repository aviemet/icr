import { useTranslation } from "react-i18next"

import { Avatar, Presence, Text } from "@/components"
import { ApplicantStatusMenu } from "@/domains/Applicants/Show/ApplicantStatusMenu"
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
}: ShowApplicantProps) => {
	const { t } = useTranslation()
	const title = employee?.person?.name || t("views.applicants.show.title")
	const hiringState = employee?.hiring_state
	const statusLabel = hiringState
		? t(`views.applicants.table.hiring_states.${hiringState}`, { defaultValue: hiringState })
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
			badge={ hiringState
				? (
					<StatusBadge
						status={ hiringState }
						colors={ employeeStatusBadgeColors }
						label={ statusLabel }
					/>
				)
				: undefined
			}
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
			actions={ can_update ? <ApplicantStatusMenu employee={ employee } /> : undefined }
			tabs={ [
				{
					id: "overview",
					label: t("views.employees.show.tabs.overview"),
					panel: (
						<Overview
							employee={ employee }
							requirement_fulfillments={ requirement_fulfillments }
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
