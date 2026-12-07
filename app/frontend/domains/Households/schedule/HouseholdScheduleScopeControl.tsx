import { useTranslation } from "react-i18next"

import { SegmentedControl } from "@/components/Inputs"

import { ALL_SCOPE_VALUE, type ScheduleScope, scopeValue } from "./resolveScheduleScope"

interface HouseholdScheduleScopeControlProps {
	memberships: Schema.HouseholdsClientsPersisted[]
	scope: ScheduleScope
	onChange: (slug: string | null) => void
}

const ALL_COLOR = "var(--mantine-primary-color-filled)"

export function HouseholdScheduleScopeControl({ memberships, scope, onChange }: HouseholdScheduleScopeControlProps) {
	const { t } = useTranslation()
	const selectedMembership = scope.kind === "client"
		? memberships.find(membership => membership.client.id === scope.clientId)
		: undefined

	return (
		<SegmentedControl
			value={ scopeValue(scope) }
			color={ selectedMembership?.client.color ?? ALL_COLOR }
			radius="md"
			onChange={ value => onChange(value === ALL_SCOPE_VALUE ? null : value) }
			options={ [
				{ value: ALL_SCOPE_VALUE, label: t("views.households.schedule.all") },
				...memberships.map(membership => ({
					value: membership.client.slug,
					label: membership.client.first_name || membership.client.full_name,
				})),
			] }
		/>
	)
}
