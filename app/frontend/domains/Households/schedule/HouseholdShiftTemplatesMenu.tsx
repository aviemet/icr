import { useTranslation } from "react-i18next"

import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { ClientShiftTemplatesButton } from "@/domains/Clients/ShiftTemplates/ClientShiftTemplatesButton"
import { Routes } from "@/lib"

interface HouseholdShiftTemplatesMenuProps {
	householdSlug: string
	memberships: Schema.HouseholdsClientsPersisted[]
	scheduleClients: EventFormClient[]
	canApply: boolean
}

export function HouseholdShiftTemplatesMenu({
	householdSlug,
	memberships,
	scheduleClients,
	canApply,
}: HouseholdShiftTemplatesMenuProps) {
	const { t } = useTranslation()

	if(memberships.length === 0) return null

	const templates = scheduleClients[0]?.shift_templates ?? []
	const clients = [{
		slug: householdSlug,
		name: memberships.map(membership => membership.client.full_name).join(", "),
		templates,
		householdSlug,
	}]
	const manageLinks = [{
		href: Routes.household(householdSlug, { tab: "templates" }),
		label: t("views.shift_templates.apply.manage"),
	}]

	return (
		<ClientShiftTemplatesButton
			clients={ clients }
			manageLinks={ manageLinks }
			canApply={ canApply }
		/>
	)
}
