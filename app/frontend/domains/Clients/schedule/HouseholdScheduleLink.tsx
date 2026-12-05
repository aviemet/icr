import { useTranslation } from "react-i18next"

import { Link } from "@/components"
import { Routes } from "@/lib"

interface HouseholdScheduleLinkProps {
	household: Pick<Schema.HouseholdsPersisted, "name" | "slug">
}

export function HouseholdScheduleLink({ household }: HouseholdScheduleLinkProps) {
	const { t } = useTranslation()

	return (
		<Link href={ Routes.scheduleHousehold(household.slug) }>
			{ t("views.clients.schedule.household_schedule", { name: household.name }) }
		</Link>
	)
}
