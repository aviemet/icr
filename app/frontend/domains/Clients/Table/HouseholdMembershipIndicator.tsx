import { useTranslation } from "react-i18next"

import { Link, Presence, Tooltip } from "@/components"
import { HomeIcon } from "@/components/Icons"
import { Routes } from "@/lib"

interface HouseholdMembershipIndicatorProps {
	household?: Schema.HouseholdsPersisted | null
}

export function HouseholdMembershipIndicator({ household }: HouseholdMembershipIndicatorProps) {
	const { t } = useTranslation()

	if(!household) return <Presence>{ null }</Presence>

	const label = t("views.clients.table.household_membership", { name: household.name })

	return (
		<Tooltip
			withArrow
			label={ household.name }
			position="top"
			transitionProps={ { transition: "fade" } }
		>
			<Link href={ Routes.household(household.slug) } aria-label={ label }>
				<HomeIcon size={ 14 } />
			</Link>
		</Tooltip>
	)
}
