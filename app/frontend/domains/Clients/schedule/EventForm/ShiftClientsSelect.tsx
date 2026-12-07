import { useMemo } from "react"
import { useTranslation } from "react-i18next"

import { useFormField } from "@/components/Form"
import { MultiSelect } from "@/components/Inputs"

import { clientParticipantIds, clientParticipants } from "./shiftClientParticipants"

interface ShiftClientsSelectProps {
	clients: Array<{ id: string, full_name?: string, name?: string }>
}

export function ShiftClientsSelect({ clients }: ShiftClientsSelectProps) {
	const { t } = useTranslation()
	const [participants, setParticipants] = useFormField("calendar_event.event_participants")

	const options = useMemo(
		() => clients.map(client => ({ value: client.id, label: client.full_name || client.name || "" })),
		[clients],
	)

	return (
		<MultiSelect
			label={ t("views.clients.schedule.event_form.clients") }
			id="calendar_event.event_participants"
			options={ options }
			value={ clientParticipantIds(participants) }
			required
			clearable={ false }
			comboboxProps={ { withinPortal: false } }
			onChange={ (nextIds) => {
				if(nextIds.length === 0) return
				setParticipants(clientParticipants(nextIds))
			} }
		/>
	)
}
