import { useTranslation } from "react-i18next"

import { Group, Link, Text } from "@/components"
import { Routes } from "@/lib"

interface MemberScheduleLinksProps {
	memberships: Schema.HouseholdsClientsPersisted[]
}

export function MemberScheduleLinks({ memberships }: MemberScheduleLinksProps) {
	const { t } = useTranslation()

	if(memberships.length === 0) return null

	return (
		<Group gap="sm" wrap="wrap">
			<Text size="sm" c="dimmed">
				{ t("views.households.schedule.member_schedules") }
			</Text>
			{ memberships.map(membership => (
				<Link
					key={ membership.id }
					href={ Routes.scheduleClient(membership.client.slug) }
				>
					{ membership.client.full_name }
				</Link>
			)) }
		</Group>
	)
}
