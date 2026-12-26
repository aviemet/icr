import { router } from "@inertiajs/react"
import { ActionIcon } from "@mantine/core"
import axios from "axios"
import dayjs from "dayjs"
import { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Group, Presence, Table, Text, Tooltip } from "@/components"
import { CalendarIcon, TrashIcon } from "@/components/Icons"
import { ServiceTypesDropdown } from "@/components/Inputs/Dropdowns"
import { ShiftNoteButton } from "@/domains/Shifts/ShiftNoteButton"
import { type IhssToggleDelta } from "@/domains/TimeSheets/ihssToggle"
import { LastEditorAvatar } from "@/domains/TimeSheets/LastEditorAvatar"
import { IhssShiftCell } from "@/features"
import { formatter, Routes } from "@/lib"
import { hoursBetween, parseTimeString } from "@/lib/dates"
import { useUpdateCalendarEvent } from "@/queries/calendarEvents/mutations"

import { AddClockTimesLink } from "./AddClockTimesLink"
import { ClockRecordLine } from "./ClockRecordLine"
import { MileageCell } from "./MileageCell"
import { type ReviewRowFormData } from "./ReviewRowFormFields"
import { ReviewRowTimes } from "./ReviewRowTimes"
import { ReviewStatusCell } from "./ReviewStatusCell"

function mergedDateTime(baseDate: Date, timeString: string): Date | null {
	const parsed = parseTimeString(timeString)

	if(parsed === null) return null

	const base = dayjs(baseDate)

	return base.hour(parsed.hour).minute(parsed.minute).second(0).millisecond(0).toDate()
}

interface ReviewRowProps {
	shift: Schema.ShiftsReview
	shiftExceptionReasons: Record<string, string[]>
	shiftOtHours: Record<string, number>
	canEditTimes: boolean
	onDelete: () => void
	deleting: boolean
	employeeSlug: string
	payPeriodId: string
	clientId?: string
	reloadHref: string
	showClientColumn: boolean
	canFacilitatorApprove: boolean
	showIhss: boolean
	canEditIhss: boolean
	canEditShiftType: boolean
	ihssAppliedHours?: number
	ihssRemaining?: number
	onIhssToggle?: (delta: IhssToggleDelta) => void
}

export function ReviewRow({
	shift,
	shiftExceptionReasons,
	shiftOtHours,
	canEditTimes,
	onDelete,
	deleting,
	employeeSlug,
	payPeriodId,
	clientId,
	reloadHref,
	showClientColumn,
	canFacilitatorApprove,
	showIhss,
	canEditIhss,
	canEditShiftType,
	ihssAppliedHours,
	ihssRemaining = 0,
	onIhssToggle,
}: ReviewRowProps) {
	const { t } = useTranslation()
	// Clocked time is what payroll pays, so it is corrected in EVV Review instead of on the schedule.
	const isClocked = Boolean(shift.clock_entry_id)

	const startDate = useMemo(() => new Date(String(shift.starts_at)), [shift.starts_at])
	const endDate = useMemo(() => new Date(String(shift.ends_at)), [shift.ends_at])
	const fullStartDate = useMemo(
		() => new Date(String(shift.full_starts_at ?? shift.starts_at)),
		[shift.full_starts_at, shift.starts_at]
	)
	const fullEndDate = useMemo(
		() => new Date(String(shift.full_ends_at ?? shift.ends_at)),
		[shift.full_ends_at, shift.ends_at]
	)
	const startLocked = fullStartDate.getTime() < startDate.getTime()
	const savedStartTime = dayjs(fullStartDate).format("HH:mm")
	const savedEndTime = dayjs(fullEndDate).format("HH:mm")
	const [startTime, setStartTime] = useState(savedStartTime)
	const [endTime, setEndTime] = useState(savedEndTime)
	const [ihssSaving, setIhssSaving] = useState(false)
	const [mileageValue, setMileageValue] = useState(shift.mileage)
	const [mileageSaving, setMileageSaving] = useState(false)
	const [prevMileage, setPrevMileage] = useState(shift.mileage)
	if(shift.mileage !== prevMileage) {
		setPrevMileage(shift.mileage)
		setMileageValue(shift.mileage)
	}

	const timesChanged = startTime !== savedStartTime || endTime !== savedEndTime
	const displayStart = timesChanged ? mergedDateTime(fullStartDate, startTime) ?? fullStartDate : startDate
	const displayEnd = timesChanged ? mergedDateTime(fullEndDate, endTime) ?? fullEndDate : endDate
	const hours = hoursBetween(displayStart, displayEnd)
	const shiftDateParam = formatter.datetime.dateUrl(String(shift.starts_at))
	const weekdayLabel = dayjs(String(shift.starts_at)).format("ddd")

	const reloadReview = useCallback(() => {
		router.get(reloadHref)
	}, [reloadHref])

	const updateEvent = useUpdateCalendarEvent({
		params: { id: shift.calendar_event_id },
		onSuccess: reloadReview,
	})

	const initialData = useMemo<ReviewRowFormData>(
		() => ({
			start_time: savedStartTime,
			end_time: savedEndTime,
		}),
		[savedStartTime, savedEndTime]
	)

	const submitWith = useCallback(
		(data: ReviewRowFormData) => {
			const startsAt = mergedDateTime(fullStartDate, data.start_time)
			const endsAt = mergedDateTime(fullEndDate, data.end_time)
			if(startsAt === null || endsAt === null) return Promise.reject(new Error("Invalid times"))
			return updateEvent.mutateAsync({
				calendar_event: {
					starts_at: startsAt.toISOString(),
					ends_at: endsAt.toISOString(),
					...(shift.is_recurring && shift.occurrence_starts_at
						? {
							edit_scope: "one" as const,
							occurrence_starts_at: new Date(String(shift.occurrence_starts_at)).toISOString(),
						}
						: {}),
				},
			})
		},
		[fullStartDate, fullEndDate, updateEvent, shift.is_recurring, shift.occurrence_starts_at]
	)

	const onTimesChange = useCallback((start: string, end: string) => {
		setStartTime(start)
		setEndTime(end)
	}, [])

	const onCancelEditTimes = useCallback(() => {
		setStartTime(savedStartTime)
		setEndTime(savedEndTime)
	}, [savedStartTime, savedEndTime])

	const toggleIhss = useCallback(async (next: { ihss: boolean, ihssHours?: number | null }) => {
		if(ihssSaving) return
		if(next.ihss === shift.ihss && (next.ihssHours ?? null) === (shift.ihss_hours ?? null)) return

		setIhssSaving(true)
		try {
			const response = await axios.patch<IhssToggleDelta>(
				Routes.ihssShift(shift.shift_id),
				{
					ihss: next.ihss,
					ihss_hours: next.ihssHours,
					pay_period_id: payPeriodId,
					client_id: clientId ?? shift.client_id,
					occurrence_starts_at: shift.occurrence_starts_at
						? new Date(String(shift.occurrence_starts_at)).toISOString()
						: new Date(String(shift.starts_at)).toISOString(),
				},
			)
			onIhssToggle?.(response.data)
		} finally {
			setIhssSaving(false)
		}
	}, [
		clientId,
		ihssSaving,
		onIhssToggle,
		payPeriodId,
		shift.client_id,
		shift.ihss,
		shift.ihss_hours,
		shift.occurrence_starts_at,
		shift.shift_id,
		shift.starts_at,
	])

	const saveMileage = useCallback(async (mileage: number | null) => {
		if(mileageSaving) return

		setMileageSaving(true)
		try {
			const response = await axios.patch<{ mileage?: string | number | null }>(
				Routes.mileageShift(shift.shift_id),
				{
					mileage,
					pay_period_id: payPeriodId,
					occurrence_starts_at: shift.occurrence_starts_at
						? new Date(String(shift.occurrence_starts_at)).toISOString()
						: new Date(String(shift.starts_at)).toISOString(),
				},
			)
			setMileageValue(response.data.mileage ?? undefined)
		} finally {
			setMileageSaving(false)
		}
	}, [
		mileageSaving,
		payPeriodId,
		shift.occurrence_starts_at,
		shift.shift_id,
		shift.starts_at,
	])

	const clientScheduleHref = shift.client_slug
		? Routes.scheduleClient(shift.client_slug, { date: shiftDateParam, view: "month" })
		: null
	const employeeScheduleHref = Routes.scheduleEmployee(employeeSlug, {
		date: shiftDateParam,
		view: "month",
	})
	const clientCalendarLabel = t("views.timesheets.employee_review.client_calendar")
	const employeeCalendarLabel = t("views.timesheets.employee_review.employee_calendar")
	const deleteShiftLabel = t("views.timesheets.employee_review.delete_shift")
	const durationHours = hoursBetween(startDate, endDate)
	const ihssDisabled = !canEditIhss || (!shift.ihss && ihssRemaining <= 0)

	return (
		<Table.Row key={ shift.id }>

			<Table.Cell>
				<Group gap={ 6 } wrap="nowrap">
					<Text size="sm">{ formatter.datetime.dateShort(shift.starts_at) }</Text>
					<Text size="xs" c="dimmed">{ weekdayLabel }</Text>
				</Group>
			</Table.Cell>

			{ showClientColumn && (
				<Table.Cell>
					<Text size="sm">
						<Presence>{ shift.client_name }</Presence>
					</Text>
				</Table.Cell>
			) }

			<Table.Cell>
				<Group gap={ 8 } wrap="nowrap" align="center">
					<ReviewRowTimes
						canEdit={ canEditTimes && !isClocked }
						startsAt={ displayStart }
						endsAt={ displayEnd }
						initialData={ initialData }
						startLocked={ startLocked }
						reloadHref={ reloadHref }
						submitWith={ submitWith }
						onTimesChange={ onTimesChange }
						onCancelEdit={ onCancelEditTimes }
					/>
					{ shift.last_editor && (
						<LastEditorAvatar editor={ shift.last_editor } />
					) }
				</Group>
				{ shift.clock_missing && canEditTimes && <AddClockTimesLink shiftId={ shift.shift_id } /> }
				{ shift.clock_entry_id && shift.scheduled_starts_at && shift.scheduled_ends_at && (
					<ClockRecordLine
						clockEntryId={ shift.clock_entry_id }
						scheduledStartsAt={ shift.scheduled_starts_at }
						scheduledEndsAt={ shift.scheduled_ends_at }
					/>
				) }
			</Table.Cell>

			<Table.Cell>
				<Text size="sm">{ formatter.number.decimal(hours, 2) }</Text>
			</Table.Cell>

			<Table.Cell>
				<MileageCell
					key={ String(mileageValue ?? "") }
					value={ mileageValue }
					canEdit={ canEditTimes }
					saving={ mileageSaving }
					onSave={ next => {
						void saveMileage(next)
					} }
				/>
			</Table.Cell>

			<Table.Cell>
				{ canEditShiftType
					? (
						<ServiceTypesDropdown
							label=""
							valueKey="id"
							value={ shift.service_type_id ?? shift.service_type?.id ?? null }
							clearable={ false }
							searchable
							size="xs"
							comboboxProps={ { withinPortal: true } }
							onChange={ (nextValue) => {
								if(!nextValue || nextValue === (shift.service_type_id ?? shift.service_type?.id)) return
								router.patch(Routes.serviceTypeShift(shift.shift_id), {
									service_type_id: nextValue,
									pay_period_id: payPeriodId,
									occurrence_starts_at: shift.occurrence_starts_at
										? new Date(String(shift.occurrence_starts_at)).toISOString()
										: new Date(String(shift.starts_at)).toISOString(),
								})
							} }
						/>
					)
					: (
						<Text size="sm">
							<Presence>{ shift.service_type?.name }</Presence>
						</Text>
					) }
			</Table.Cell>

			{ showIhss && (
				<Table.Cell>
					<IhssShiftCell
						checked={ shift.ihss }
						requestedHours={ shift.ihss_hours }
						appliedHours={ ihssAppliedHours }
						durationHours={ durationHours }
						disabled={ ihssDisabled }
						saving={ ihssSaving }
						onToggle={ next => {
							void toggleIhss(next)
						} }
					/>
				</Table.Cell>
			) }

			<Table.Cell>
				<Text size="sm">{ formatter.number.decimal(shiftOtHours[shift.id] ?? 0, 2) }</Text>
			</Table.Cell>

			<Table.Cell>
				<Text size="sm" c="dimmed">
					{ (shiftExceptionReasons[shift.id]?.length ?? 0) > 0
						? shiftExceptionReasons[shift.id].join("; ")
						: t("views.timesheets.index.no_value") }
				</Text>
			</Table.Cell>

			{ canFacilitatorApprove && (
				<Table.Cell>
					<ReviewStatusCell shift={ shift } payPeriodId={ payPeriodId } />
				</Table.Cell>
			) }

			<Table.Cell className="actionsCell">
				<Group gap={ 4 } wrap="nowrap">
					<ShiftNoteButton
						shiftId={ shift.shift_id }
						noteStatus={ shift.shift_note_status }
						notesAllowed={ shift.shift_notes_allowed }
						canWrite={ false }
						requiredMissing={ shift.shift_note_required_missing }
						submittedLate={ shift.shift_note_submitted_late }
					/>
					{ clientScheduleHref && (
						<Tooltip label={ clientCalendarLabel } withArrow>
							<ActionIcon
								component="a"
								href={ clientScheduleHref }
								color="teal"
								variant="light"
								size="sm"
								aria-label={ clientCalendarLabel }
								onClick={ (event) => {
									event.preventDefault()
									router.visit(clientScheduleHref)
								} }
							>
								<CalendarIcon size={ 14 } />
							</ActionIcon>
						</Tooltip>
					) }
					<Tooltip label={ employeeCalendarLabel } withArrow>
						<ActionIcon
							component="a"
							href={ employeeScheduleHref }
							color="indigo"
							variant="light"
							size="sm"
							aria-label={ employeeCalendarLabel }
							onClick={ (event) => {
								event.preventDefault()
								router.visit(employeeScheduleHref)
							} }
						>
							<CalendarIcon size={ 14 } />
						</ActionIcon>
					</Tooltip>
					{ canEditTimes && !isClocked && (
						<Tooltip label={ deleteShiftLabel } withArrow>
							<ActionIcon
								color="red"
								variant="light"
								size="sm"
								aria-label={ deleteShiftLabel }
								loading={ deleting }
								disabled={ deleting }
								onClick={ onDelete }
							>
								<TrashIcon size={ 14 } />
							</ActionIcon>
						</Tooltip>
					) }
				</Group>
			</Table.Cell>

		</Table.Row>
	)
}
