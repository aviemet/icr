import dayjs from "dayjs"
import { useTranslation } from "react-i18next"

import { Box, Group, Text } from "@/components"
import { datetime } from "@/lib/formatters"

import { ApplyWeekDay } from "./ApplyWeekDay"

type ApplyWeekRowProps = {
	week: Date[]
	month: Date
	occupiedDays: Set<string>
	selected: boolean
	occupied: boolean
	disabled: boolean
	onToggle: () => void
}

export function ApplyWeekRow({
	week,
	month,
	occupiedDays,
	selected,
	occupied,
	disabled,
	onToggle,
}: ApplyWeekRowProps) {
	const { t } = useTranslation()
	const weekStart = week[0]
	const weekEnd = week[6]

	return (
		<Box
			role="button"
			tabIndex={ disabled ? -1 : 0 }
			aria-pressed={ selected }
			aria-disabled={ disabled }
			onClick={ () => {
				if(!disabled) onToggle()
			} }
			onKeyDown={ (event) => {
				if(disabled) return
				if(event.key === "Enter" || event.key === " ") {
					event.preventDefault()
					onToggle()
				}
			} }
			style={ {
				padding: 8,
				borderRadius: 8,
				cursor: disabled ? "not-allowed" : "pointer",
				opacity: occupied ? 0.72 : 1,
				outline: selected ? "2px solid var(--mantine-color-blue-6)" : "1px solid var(--mantine-color-default-border)",
				background: selected ? "var(--mantine-color-blue-light)" : undefined,
			} }
		>
			<Group justify="space-between" mb={ 6 }>
				<Text size="sm" fw={ 600 }>
					{ t("views.shift_templates.apply.week_of", {
						start: datetime.range(weekStart, weekEnd).split(" - ")[0],
						end: datetime.range(weekStart, weekEnd).split(" - ")[1],
					}) }
				</Text>
				{ occupied && (
					<Text size="xs" c="orange">
						{ t("views.shift_templates.apply.has_shifts") }
					</Text>
				) }
			</Group>
			<Box
				style={ {
					display: "grid",
					gridTemplateColumns: "repeat(7, 1fr)",
					gap: 4,
				} }
			>
				{ week.map(day => (
					<ApplyWeekDay
						key={ datetime.dateUrl(day) }
						day={ day }
						inMonth={ dayjs(day).month() === dayjs(month).month() }
						occupied={ occupiedDays.has(datetime.dateUrl(day)) }
					/>
				)) }
			</Box>
		</Box>
	)
}
