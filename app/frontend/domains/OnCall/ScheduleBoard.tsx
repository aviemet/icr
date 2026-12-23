import { useTranslation } from "react-i18next"

import { Group, Section, Stack } from "@/components"
import { Page } from "@/components/Page"
import { CurrentHolder } from "@/domains/OnCall/CurrentHolder"
import { SettingsLink } from "@/domains/OnCall/SettingsLink"
import { OnCallScheduleCalendar } from "@/domains/Settings/OnCall/OnCallScheduleCalendar"
import { FormBandSection } from "@/features"
import { useOperationsCrumb } from "@/layouts/OperationsLayout/useOperationsCrumb"
import { Routes } from "@/lib"

export interface ScheduleBoardProps {
	label: string
	handoffTime: string
	current: Schema.DashboardStatsOnCall | null
	periods: Schema.OnCallPeriod[]
}

export function ScheduleBoard({ label, handoffTime, current, periods }: ScheduleBoardProps) {
	const { t } = useTranslation()
	const operationsCrumb = useOperationsCrumb()

	return (
		<Page
			title={ t("views.on_call.schedule.title", { label }) }
			breadcrumbs={ [
				operationsCrumb,
				{ title: t("views.on_call.schedule.breadcrumb"), href: Routes.onCallSchedule() },
			] }
		>
			<Section variant="panel">
				<FormBandSection
					title={ t("views.on_call.schedule.heading", { label }) }
					description={ t("views.on_call.schedule.description") }
					aside={ (
						<Stack gap="xs">
							<CurrentHolder current={ current } />
							<Group justify="flex-end">
								<SettingsLink />
							</Group>
						</Stack>
					) }
				>
					<Stack gap="md">
						<OnCallScheduleCalendar
							periods={ periods }
							handoffTime={ handoffTime }
							readOnly
						/>
					</Stack>
				</FormBandSection>
			</Section>
		</Page>
	)
}
