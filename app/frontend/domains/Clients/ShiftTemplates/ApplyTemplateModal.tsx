import { Link, router } from "@inertiajs/react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import dayjs from "dayjs"
import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import { Select } from "@/components/Inputs"
import { Modal, TriggerComponent, useModalContext } from "@/components/Modal"
import { Routes } from "@/lib"
import { resolveFirstDayOfWeek } from "@/lib/firstDayOfWeek"
import { datetime } from "@/lib/formatters"
import { usePageProps } from "@/lib/hooks"
import { useGetClientSchedules } from "@/queries/clients"
import { useGetHouseholdSchedules } from "@/queries/households"

import { ApplyTemplateAlerts } from "./ApplyTemplateAlerts"
import { ApplyWeekRow } from "./ApplyWeekRow"
import {
	occupiedDayKeys,
	occupancyRange,
	templateMonthWeeks,
	weekBlocked,
	weekStartKey,
	type OccupancyEvent,
	type OccupancyTemplateEntry,
} from "./applyWeeks"
import { previewShiftTemplateApply } from "./previewApply"

export type ApplyTemplateClient = {
	slug: string
	name: string
	templates: Schema.ShiftTemplatesIndex[]
	householdSlug?: string
}

type ApplyTemplateModalProps = {
	clients: ApplyTemplateClient[]
	initialClientSlug?: string
	canApply: boolean
	trigger: TriggerComponent
}

function weekdayLabels(firstDayOfWeek: number): string[] {
	const weekStart = dayjs().day(firstDayOfWeek)
	return Array.from({ length: 7 }, (_value, index) => weekStart.add(index, "day").format("dd"))
}

function ApplyTemplateModalBody({
	clients,
	initialClientSlug,
	canApply,
}: {
	clients: ApplyTemplateClient[]
	initialClientSlug?: string
	canApply: boolean
}) {
	const { t } = useTranslation()
	const { close, opened } = useModalContext()
	const { settings } = usePageProps()
	const queryClient = useQueryClient()
	const firstDayOfWeek = resolveFirstDayOfWeek(settings?.first_day_of_week)
	const timezone = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone, [])
	const defaultClientSlug = initialClientSlug && clients.some(client => client.slug === initialClientSlug)
		? initialClientSlug
		: clients[0]?.slug
	const [clientSlug, setClientSlug] = useState(defaultClientSlug ?? "")
	const selectedClient = clients.find(client => client.slug === clientSlug) ?? clients[0]
	const templates = selectedClient?.templates ?? []
	const [templateId, setTemplateId] = useState(templates[0]?.id ?? "")
	const resolvedTemplateId = templates.some(template => template.id === templateId)
		? templateId
		: (templates[0]?.id ?? "")
	const [month, setMonth] = useState(() => dayjs().startOf("month").toDate())
	const [selectedWeeks, setSelectedWeeks] = useState<Set<string>>(() => new Set())
	const [schedulingExplanation, setSchedulingExplanation] = useState("")

	const weeks = useMemo(() => templateMonthWeeks(month, firstDayOfWeek), [firstDayOfWeek, month])
	const range = useMemo(() => occupancyRange(weeks), [weeks])
	const labels = useMemo(() => weekdayLabels(firstDayOfWeek), [firstDayOfWeek])

	const householdSlug = selectedClient?.householdSlug
	const clientSchedule = useGetClientSchedules({
		slug: selectedClient?.slug ?? "",
		view: "agenda",
		start: range ? datetime.dateUrl(range.start) : undefined,
		end: range ? datetime.dateUrl(range.end) : undefined,
		timezone,
	}, {
		enabled: opened && !householdSlug && Boolean(selectedClient?.slug) && range !== null,
		refetchOnWindowFocus: false,
	})
	const householdSchedule = useGetHouseholdSchedules({
		slug: householdSlug ?? "",
		view: "agenda",
		start: range ? datetime.dateUrl(range.start) : undefined,
		end: range ? datetime.dateUrl(range.end) : undefined,
		timezone,
	}, {
		enabled: opened && Boolean(householdSlug) && range !== null,
		refetchOnWindowFocus: false,
	})
	const data: OccupancyEvent[] | undefined = householdSlug ? householdSchedule.data : clientSchedule.data
	const isLoading = householdSlug ? householdSchedule.isLoading : clientSchedule.isLoading
	const isError = householdSlug ? householdSchedule.isError : clientSchedule.isError
	const selectedTemplate = templates.find(template => template.id === resolvedTemplateId)
	const occupancyEntries = useMemo((): OccupancyTemplateEntry[] => (
		(selectedTemplate?.shift_template_entries ?? []).map(entry => ({
			day_of_week: entry.day_of_week,
			starts_at: entry.starts_at,
			ends_at: entry.ends_at,
			employee_id: entry.employee_id,
			service_type_id: entry.service_type_id,
			client_ids: entry.client_ids,
		}))
	), [selectedTemplate])

	const occupiedDays = useMemo(
		() => occupiedDayKeys(data ?? [], weeks.flat()),
		[data, weeks],
	)
	const weekIsBlocked = useMemo(() => {
		return (week: Date[]) => weekBlocked(week, data ?? [], occupancyEntries, firstDayOfWeek)
	}, [data, firstDayOfWeek, occupancyEntries])
	const selectedAvailableWeeks = useMemo(() => {
		return new Set(
			Array.from(selectedWeeks).filter((key) => {
				const week = weeks.find(candidate => weekStartKey(candidate[0], firstDayOfWeek) === key)
				return week !== undefined && !isLoading && !isError && !weekIsBlocked(week)
			}),
		)
	}, [firstDayOfWeek, isError, isLoading, selectedWeeks, weekIsBlocked, weeks])
	const selectedWeekStarts = useMemo(
		() => Array.from(selectedAvailableWeeks).sort(),
		[selectedAvailableWeeks],
	)
	const {
		data: applyPreview,
		isLoading: previewLoading,
		isError: previewError,
	} = useQuery({
		queryKey: ["shift-template-apply-preview", selectedClient?.slug, resolvedTemplateId, selectedWeekStarts],
		queryFn: () => previewShiftTemplateApply(
			selectedClient?.slug ?? "",
			resolvedTemplateId,
			selectedWeekStarts,
			householdSlug,
		),
		enabled: opened && Boolean(selectedClient?.slug) && Boolean(resolvedTemplateId) && selectedWeekStarts.length > 0,
		refetchOnWindowFocus: false,
	})
	const previewAlerts = applyPreview?.alerts ?? []
	const requiresExplanation = Boolean(applyPreview?.requires_explanation)

	const toggleWeek = (week: Date[]) => {
		if(weekIsBlocked(week) || isLoading || isError) return
		const key = weekStartKey(week[0], firstDayOfWeek)
		setSelectedWeeks((previous) => {
			const next = new Set(previous)
			if(next.has(key)) next.delete(key)
			else next.add(key)
			return next
		})
	}

	const handleApply = () => {
		if(!canApply || !selectedClient || !resolvedTemplateId) return
		if(selectedWeekStarts.length === 0 || previewLoading || previewError) return
		if(requiresExplanation && schedulingExplanation.trim().length === 0) return

		const applyUrl = householdSlug
			? Routes.applyHouseholdShiftTemplate(householdSlug, resolvedTemplateId)
			: Routes.applyClientShiftTemplate(selectedClient.slug, resolvedTemplateId)
		router.post(applyUrl, {
			week_starts: selectedWeekStarts,
			scheduling_explanation: schedulingExplanation.trim() || undefined,
		}, {
			onSuccess: () => {
				if(householdSlug) {
					void queryClient.invalidateQueries({ queryKey: [`households/${householdSlug}/schedule`] })
				}
				if(selectedClient.slug) {
					void queryClient.invalidateQueries({ queryKey: [`clients/${selectedClient.slug}/schedule`] })
				}
				close()
				setSelectedWeeks(new Set())
				setSchedulingExplanation("")
			},
		})
	}

	if(clients.length === 0) {
		return (
			<Text>{ t("views.shift_templates.apply.no_templates") }</Text>
		)
	}

	return (
		<Stack gap="md">
			<Text size="sm" c="dimmed">
				{ t("views.shift_templates.apply.week_help") }
			</Text>

			{ clients.length > 1 && (
				<Select
					label={ t("views.shift_templates.apply.select_client") }
					options={ clients.map(client => ({ value: client.slug, label: client.name })) }
					value={ selectedClient?.slug ?? null }
					onChange={ value => {
						if(!value) return
						setClientSlug(value)
						setSelectedWeeks(new Set())
					} }
				/>
			) }

			{ templates.length === 0
				? (
					<Stack gap="sm">
						<Text>{ t("views.shift_templates.apply.no_templates") }</Text>
						{ selectedClient && (
							<Button
								component={ Link }
								href={ Routes.client(selectedClient.slug, { tab: "templates" }) }
								variant="light"
							>
								{ t("views.shift_templates.apply.manage") }
							</Button>
						) }
					</Stack>
				)
				: (
					<>
						<Select
							label={ t("views.shift_templates.apply.select_template") }
							options={ templates.map(template => ({
								value: template.id,
								label: template.name ?? template.id,
							})) }
							value={ resolvedTemplateId || null }
							onChange={ value => {
								if(value) setTemplateId(value)
							} }
						/>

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

						<Group grow gap={ 4 }>
							{ labels.map(label => (
								<Text key={ label } size="xs" ta="center" c="dimmed">{ label }</Text>
							)) }
						</Group>

						{ isLoading && (
							<Text size="sm" c="dimmed">{ t("views.shift_templates.apply.loading_weeks") }</Text>
						) }
						{ isError && (
							<Text size="sm" c="red">{ t("views.shift_templates.apply.weeks_unavailable") }</Text>
						) }

						<Stack gap="xs">
							{ weeks.map((week) => {
								const key = weekStartKey(week[0], firstDayOfWeek)
								const occupied = weekIsBlocked(week)
								return (
									<ApplyWeekRow
										key={ key }
										week={ week }
										month={ month }
										occupiedDays={ occupiedDays }
										selected={ selectedAvailableWeeks.has(key) }
										occupied={ occupied }
										disabled={ occupied || isLoading || isError }
										onToggle={ () => toggleWeek(week) }
									/>
								)
							}) }
						</Stack>

						{ selectedWeekStarts.length > 0 && (
							<ApplyTemplateAlerts
								alerts={ previewAlerts }
								requiresExplanation={ requiresExplanation }
								explanation={ schedulingExplanation }
								onExplanationChange={ setSchedulingExplanation }
								loading={ previewLoading }
								unavailable={ previewError }
							/>
						) }
					</>
				) }

			<Group justify="flex-end">
				<Button variant="default" onClick={ close }>
					{ t("views.common.actions.cancel") }
				</Button>
				<Button
					onClick={ handleApply }
					disabled={
						!canApply
						|| templates.length === 0
						|| selectedAvailableWeeks.size === 0
						|| isLoading
						|| isError
						|| previewLoading
						|| previewError
						|| (requiresExplanation && schedulingExplanation.trim().length === 0)
					}
				>
					{ t("views.shift_templates.apply.confirm") }
				</Button>
			</Group>
		</Stack>
	)
}

export function ApplyTemplateModal({
	clients,
	initialClientSlug,
	canApply,
	trigger,
}: ApplyTemplateModalProps) {
	const { t } = useTranslation()

	return (
		<Modal trigger={ trigger } title={ t("views.shift_templates.apply.title") } size="lg">
			<ApplyTemplateModalBody
				clients={ clients }
				initialClientSlug={ initialClientSlug }
				canApply={ canApply }
			/>
		</Modal>
	)
}
