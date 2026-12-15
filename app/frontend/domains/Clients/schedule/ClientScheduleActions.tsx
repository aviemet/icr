import { useTranslation } from "react-i18next"

import { Box, Button, Group } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { Modal } from "@/components/Modal"
import { EventForm } from "@/domains/Clients/schedule/EventForm"
import { ClientShiftTemplatesButton } from "@/domains/Clients/ShiftTemplates/ClientShiftTemplatesButton"
import { HighlightOpenShiftsSwitch } from "@/features/CalendarSchedule"
import { Routes } from "@/lib"

interface ClientScheduleActionsProps {
	client: Schema.ClientsSchedule
	directors: Schema.EmployeesPersisted[]
	showOpenShifts: boolean
	highlightOpenShifts: boolean
	onHighlightOpenShiftsChange: (highlightOpenShifts: boolean) => void
	canCreateShift: boolean
	onShiftSaved?: (shiftId: string) => void
}

export function ClientScheduleActions({
	client,
	directors,
	showOpenShifts,
	highlightOpenShifts,
	onHighlightOpenShiftsChange,
	canCreateShift,
	onShiftSaved,
}: ClientScheduleActionsProps) {
	const { t } = useTranslation()

	return (
		<Group gap="sm">
			<HighlightOpenShiftsSwitch
				showOpenShifts={ showOpenShifts }
				checked={ highlightOpenShifts }
				onChange={ onHighlightOpenShiftsChange }
			/>
			<ClientShiftTemplatesButton
				clients={ [{
					slug: client.slug,
					name: client.full_name,
					templates: client.shift_templates ?? [],
					householdSlug: client.household?.slug,
				}] }
				manageLinks={ [{
					href: client.household?.slug
						? Routes.household(client.household.slug, { tab: "templates" })
						: Routes.client(client.slug, { tab: "templates" }),
					label: t("views.shift_templates.apply.manage"),
				}] }
				canApply={ canCreateShift }
			/>
			{ canCreateShift && (
				<Box>
					<Modal
						trigger={
							<Button leftSection={ <PlusIcon /> }>
								{ t("views.clients.schedule.new_shift") }
							</Button>
						}
						title={ t("views.clients.schedule.new_shift") }
					>
						<EventForm
							client={ client }
							directors={ directors }
							onShiftSaved={ onShiftSaved }
						/>
					</Modal>
				</Box>
			) }
		</Group>
	)
}
