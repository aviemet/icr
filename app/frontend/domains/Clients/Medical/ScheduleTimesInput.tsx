import { CloseButton } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Badge, Button, Group, Stack, Text } from "@/components"
import { useFormField, useFormFieldError } from "@/components/Form"
import { TimeInput } from "@/components/Inputs"
import { CLOCK_PATTERN, formatClock, normalizeClock } from "@/features/Mar"
import { useAgencyTime } from "@/lib/hooks"

const clockList = (value: unknown): string[] => {
	if(!Array.isArray(value)) return []
	return value.filter((entry): entry is string => typeof entry === "string" && CLOCK_PATTERN.test(entry))
}

interface ScheduleTimesInputProps {
	name: string
	label: string
}

export function ScheduleTimesInput({ name, label }: ScheduleTimesInputProps) {
	const { t } = useTranslation()
	const agencyTime = useAgencyTime()
	const [value, setValue] = useFormField(name, [])
	const error = useFormFieldError(name)
	const [draft, setDraft] = useState("")
	const times = clockList(value)

	const add = () => {
		const clock = normalizeClock(draft)
		if(!CLOCK_PATTERN.test(clock) || times.includes(clock)) return
		setValue([...times, clock].sort())
		setDraft("")
	}

	const remove = (clock: string) => setValue(times.filter(entry => entry !== clock))

	return (
		<Stack gap="xs">
			<Group align="flex-end" gap="sm">
				<TimeInput
					label={ label }
					value={ draft }
					onChange={ setDraft }
					style={ { flex: 1 } }
				/>
				<Button variant="light" onClick={ add } disabled={ !draft }>
					{ t("views.medications.orders.add_time") }
				</Button>
			</Group>
			<Group gap="xs">
				{ times.length === 0 && <Text size="sm" c="dimmed">{ t("views.medications.orders.no_times") }</Text> }
				{ times.map(clock => (
					<Badge
						key={ clock }
						size="lg"
						variant="light"
						rightSection={ (
							<CloseButton
								size="xs"
								aria-label={ t("views.medications.orders.remove_time", { time: formatClock(clock) }) }
								onClick={ () => remove(clock) }
							/>
						) }
					>
						{ formatClock(clock) }
					</Badge>
				)) }
			</Group>
			{ error && <Text size="sm" c="red">{ error }</Text> }
			<Text size="xs" c="dimmed">{ t("views.medications.orders.times_hint", { zone: agencyTime.timeZone }) }</Text>
		</Stack>
	)
}
