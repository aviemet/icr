import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Grid, Text } from "@/components"
import { DateInput, TimeInput } from "@/components/Inputs"
import { formatter } from "@/lib"

import {
	isOffboardingEffectiveFuture,
	resolveOffboardingEffectiveAt,
} from "./offboardingSchedule"

export function useOffboardingLastDayState() {
	const [date, setDate] = useState(() => formatter.datetime.dateUrl(new Date()))
	const [time, setTime] = useState("")

	return {
		date,
		time,
		setDate,
		setTime,
		effectiveAt: resolveOffboardingEffectiveAt(date, time),
		isFuture: isOffboardingEffectiveFuture(date, time),
	}
}

export interface OffboardingLastDayFieldsProps {
	date: string
	time: string
	onDateChange: (date: string) => void
	onTimeChange: (time: string) => void
}

export function OffboardingLastDayFields({
	date,
	time,
	onDateChange,
	onTimeChange,
}: OffboardingLastDayFieldsProps) {
	const { t } = useTranslation()

	return (
		<>
			<Grid.Col span={ { xxs: 12, xs: 4 } }>
				<DateInput
					name="employee.inactive_at"
					label={ t("views.employees.status.offboarding.last_day") }
					required
					value={ date }
					valueFormat="YYYY-MM-DD"
					onChange={ (value) => {
						if(typeof value === "string") {
							onDateChange(value)
							return
						}
						if(value instanceof Date) {
							onDateChange(formatter.datetime.dateUrl(value))
							return
						}
						onDateChange("")
					} }
				/>
			</Grid.Col>

			<Grid.Col span={ { xxs: 12, xs: 4 } }>
				<TimeInput
					name="employee.inactive_at_time"
					label={ t("views.employees.status.offboarding.time") }
					value={ time }
					onChange={ (value) => {
						onTimeChange(typeof value === "string" ? value : "")
					} }
					clearable
				/>
			</Grid.Col>
		</>
	)
}

export function OffboardingScheduleNotice({
	label,
	date,
	time,
}: {
	label: string
	date: string
	time: string
}) {
	const effectiveAt = resolveOffboardingEffectiveAt(date, time)
	if(effectiveAt === null || !isOffboardingEffectiveFuture(date, time)) return null

	return (
		<Text size="sm" c="dimmed">
			{ `${label} ${formatter.datetime.dateTimeLong(effectiveAt)}.` }
		</Text>
	)
}
