import { router } from "@inertiajs/react"
import dayjs from "dayjs"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Button, Group, Stack, Text } from "@/components"
import { Textarea } from "@/components/Inputs"
import { Modal, TriggerComponent, useModalContext } from "@/components/Modal"
import { Routes } from "@/lib"
import { datetime } from "@/lib/formatters"

type ApplyTemplateModalProps = {
	clientSlug: string
	templateId: string
	trigger: TriggerComponent
}

function weekStartKey(date: Date): string {
	const monday = dayjs(date).day() === 0
		? dayjs(date).subtract(6, "day")
		: dayjs(date).day(1)
	return datetime.dateUrl(monday.startOf("day").toDate())
}

function monthWeeks(anchor: Date): Date[][] {
	const start = dayjs(anchor).startOf("month")
	const end = dayjs(anchor).endOf("month")
	const cursorStart = start.day() === 0 ? start.subtract(6, "day") : start.day(1)
	const weeks: Date[][] = []
	let cursor = cursorStart.startOf("day")

	while(weeks.length < 6) {
		const week: Date[] = []
		for(let index = 0; index < 7; index += 1) {
			week.push(cursor.add(index, "day").toDate())
		}
		weeks.push(week)
		cursor = cursor.add(7, "day")
		if(cursor.isAfter(end) && week.every(day => dayjs(day).month() !== start.month())) {
			break
		}
	}

	return weeks
}

function ApplyTemplateModalBody({
	clientSlug,
	templateId,
}: {
	clientSlug: string
	templateId: string
}) {
	const { t } = useTranslation()
	const { close } = useModalContext()
	const [month, setMonth] = useState(() => dayjs().startOf("month").toDate())
	const [selectedWeeks, setSelectedWeeks] = useState<Set<string>>(() => new Set())
	const [schedulingExplanation, setSchedulingExplanation] = useState("")

	const weeks = useMemo(() => monthWeeks(month), [month])
	const weekdayLabels = useMemo(() => {
		const monday = dayjs().day(1)
		return Array.from({ length: 7 }, (_, index) => monday.add(index, "day").format("dd"))
	}, [])

	const toggleWeek = (week: Date[]) => {
		const key = weekStartKey(week[0])
		setSelectedWeeks(previous => {
			const next = new Set(previous)
			if(next.has(key)) next.delete(key)
			else next.add(key)
			return next
		})
	}

	const handleApply = () => {
		const weekStarts = Array.from(selectedWeeks)
		if(weekStarts.length === 0) return

		router.post(Routes.applyClientShiftTemplate(clientSlug, templateId), {
			week_starts: weekStarts,
			scheduling_explanation: schedulingExplanation.trim() || undefined,
		}, {
			onSuccess: () => {
				close()
				setSelectedWeeks(new Set())
				setSchedulingExplanation("")
			},
		})
	}

	return (
		<Stack gap="md">
			<Group justify="space-between">
				<Button
					variant="subtle"
					onClick={ () => setMonth(dayjs(month).subtract(1, "month").toDate()) }
				>
					{ dayjs(month).subtract(1, "month").format("MMM") }
				</Button>
				<Text fw={ 600 }>{ dayjs(month).format("MMMM YYYY") }</Text>
				<Button
					variant="subtle"
					onClick={ () => setMonth(dayjs(month).add(1, "month").toDate()) }
				>
					{ dayjs(month).add(1, "month").format("MMM") }
				</Button>
			</Group>

			<Box
				style={ {
					display: "grid",
					gridTemplateColumns: "repeat(7, 1fr)",
					gap: 4,
				} }
			>
				{ weekdayLabels.map(label => (
					<Text key={ label } size="xs" ta="center" c="dimmed">{ label }</Text>
				)) }
			</Box>

			<Stack gap="xs">
				{ weeks.map(week => {
					const key = weekStartKey(week[0])
					const selected = selectedWeeks.has(key)
					return (
						<Box
							key={ key }
							role="button"
							tabIndex={ 0 }
							onClick={ () => toggleWeek(week) }
							onKeyDown={ (event) => {
								if(event.key === "Enter" || event.key === " ") {
									event.preventDefault()
									toggleWeek(week)
								}
							} }
							style={ {
								display: "grid",
								gridTemplateColumns: "repeat(7, 1fr)",
								gap: 4,
								padding: 4,
								borderRadius: 6,
								cursor: "pointer",
								outline: selected ? "2px solid var(--mantine-color-blue-6)" : "1px solid transparent",
								background: selected ? "var(--mantine-color-blue-light)" : undefined,
							} }
						>
							{ week.map(day => {
								const inMonth = dayjs(day).month() === dayjs(month).month()
								return (
									<Text
										key={ day.toISOString() }
										size="sm"
										ta="center"
										c={ inMonth ? undefined : "dimmed" }
									>
										{ dayjs(day).date() }
									</Text>
								)
							}) }
						</Box>
					)
				}) }
			</Stack>

			<Textarea
				label={ t("views.schedule_alerts.template_explanation_label") }
				description={ t("views.schedule_alerts.template_explanation_description") }
				value={ schedulingExplanation }
				onChange={ event => setSchedulingExplanation(event.currentTarget.value) }
				minRows={ 2 }
			/>

			<Group justify="flex-end">
				<Button variant="default" onClick={ close }>
					{ t("views.common.actions.cancel") }
				</Button>
				<Button
					onClick={ handleApply }
					disabled={ selectedWeeks.size === 0 }
				>
					{ t("views.shift_templates.apply.confirm") }
				</Button>
			</Group>
		</Stack>
	)
}

export function ApplyTemplateModal({ clientSlug, templateId, trigger }: ApplyTemplateModalProps) {
	const { t } = useTranslation()

	return (
		<Modal trigger={ trigger } title={ t("views.shift_templates.apply.title") }>
			<ApplyTemplateModalBody clientSlug={ clientSlug } templateId={ templateId } />
		</Modal>
	)
}
