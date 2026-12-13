import { useTranslation } from "react-i18next"

import { Box, Button, Group } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { Modal } from "@/components/Modal"
import { EventForm, type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { OpenShiftsSwitch } from "@/features/CalendarSchedule"

import { HouseholdShiftTemplatesMenu } from "./HouseholdShiftTemplatesMenu"

interface HouseholdScheduleActionsProps {
	householdSlug: string
	memberships: Schema.HouseholdsClientsPersisted[]
	scheduleClients: EventFormClient[]
	defaultClientIds?: string[]
	directors: Schema.EmployeesPersisted[]
	showOpenShifts: boolean
	onShowOpenShiftsChange: (showOpenShifts: boolean) => void
	onOpenShiftsLabelHoverChange: (hovered: boolean) => void
	canCreateShift: boolean
	onShiftSaved?: (shiftId: string) => void
}

export function HouseholdScheduleActions({
	householdSlug,
	memberships,
	scheduleClients,
	defaultClientIds,
	directors,
	showOpenShifts,
	onShowOpenShiftsChange,
	onOpenShiftsLabelHoverChange,
	canCreateShift,
	onShiftSaved,
}: HouseholdScheduleActionsProps) {
	const { t } = useTranslation()
	const defaultClient = scheduleClients.find(scheduleClient => defaultClientIds?.includes(scheduleClient.id)) ?? scheduleClients[0]

	return (
		<Group gap="sm">
			<OpenShiftsSwitch
				checked={ showOpenShifts }
				onChange={ onShowOpenShiftsChange }
				onLabelHoverChange={ onOpenShiftsLabelHoverChange }
			/>
			<HouseholdShiftTemplatesMenu
				householdSlug={ householdSlug }
				memberships={ memberships }
				scheduleClients={ scheduleClients }
				canApply={ canCreateShift }
			/>
			{ canCreateShift && defaultClient && (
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
							client={ defaultClient }
							memberClients={ scheduleClients }
							initialClientIds={ defaultClientIds }
							directors={ directors }
							onShiftSaved={ onShiftSaved }
						/>
					</Modal>
				</Box>
			) }
		</Group>
	)
}
