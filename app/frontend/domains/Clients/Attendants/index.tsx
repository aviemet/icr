import { Checkbox } from "@mantine/core"
import { useCallback, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { DataTable, Group, Link, Table, Text, type TableColumn } from "@/components"
import { DeleteButton } from "@/components/Button"
import { DateTimeFormatter } from "@/components/Formatters"
import { CheckIcon, CrossIcon } from "@/components/Icons"
import { ColumnTextFilter } from "@/components/Table"
import {
	DateRangeFilterInput,
	type DateRangeFilterValue,
} from "@/components/Table/Filters"
import { CollectionAddModal, CollectionPanel } from "@/features"
import { attendantColor } from "@/features/CalendarSchedule"
import { Routes } from "@/lib"
import { useLocation, useRecordCanUpdate } from "@/lib/hooks"
import { useGetClientAttendantOptions, type AttendantCandidate } from "@/queries"

import { AssignAttendantForm } from "./AssignAttendantForm"
import { AttendantColorSwatch } from "./AttendantColorSwatch"
import { CustomAttendantColorsSwitch } from "./CustomAttendantColorsSwitch"
import {
	emptyAttendantTableFilters,
	filterAssignedRows,
	sortAssignedRows,
	type AttendantTableFilters,
	type AttendantTableRow,
} from "./filterAssignedRows"

interface ClientAttendantsProps {
	client: Schema.ClientsShow
}

export function ClientAttendants({ client }: ClientAttendantsProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const location = useLocation()
	const [filters, setFilters] = useState<AttendantTableFilters>(emptyAttendantTableFilters)
	const { data } = useGetClientAttendantOptions({ slug: client.slug })
	const trainingFacets = useMemo(() => data?.facets.trainings ?? [], [data?.facets.trainings])
	const matchingTagFacets = useMemo(() => data?.facets.matching_tags ?? [], [data?.facets.matching_tags])
	const assignedById = useMemo(() => {
		const map = new Map<string, AttendantCandidate>()
		for(const row of data?.assigned ?? []) {
			map.set(row.id, row)
		}
		return map
	}, [data?.assigned])

	const rows = useMemo((): AttendantTableRow[] => (
		(client.clients_attendants ?? []).map(assignment => ({
			id: assignment.id,
			attendant_id: assignment.attendant_id,
			name: assignment.attendant.person.name,
			slug: assignment.attendant.slug,
			role: assignment.role,
			starts_at: assignment.starts_at,
			met_training_ids: assignedById.get(assignment.attendant_id)?.met_training_ids ?? [],
			met_matching_tag_ids: assignedById.get(assignment.attendant_id)?.met_matching_tag_ids ?? [],
			color: attendantColor(client, assignment.attendant),
		}))
	), [assignedById, client])

	const visibleRows = useMemo(() => {
		const filtered = filterAssignedRows(rows, filters)
		const sort = typeof location.paramsAsJson.sort === "string"
			? location.paramsAsJson.sort
			: null
		const direction = location.paramsAsJson.direction === "asc" || location.paramsAsJson.direction === "desc"
			? location.paramsAsJson.direction
			: null

		return sortAssignedRows(filtered, sort, direction)
	}, [filters, location.paramsAsJson.direction, location.paramsAsJson.sort, rows])

	const setNameFilter = useCallback((value: string) => {
		setFilters(current => ({ ...current, name: value }))
	}, [])

	const setStartsAtFilter = useCallback((value: DateRangeFilterValue) => {
		setFilters(current => ({ ...current, startsAt: value }))
	}, [])

	const toggleMetOnly = useCallback((trainingId: string, checked: boolean) => {
		setFilters(current => ({
			...current,
			metOnlyTrainingIds: checked
				? [...current.metOnlyTrainingIds, trainingId]
				: current.metOnlyTrainingIds.filter(entry => entry !== trainingId),
		}))
	}, [])

	const columns = useMemo((): TableColumn<AttendantTableRow>[] => {
		const trainingColumns: TableColumn<AttendantTableRow>[] = trainingFacets.map(training => ({
			accessor: `training_${training.id}`,
			title: training.name,
			sortable: true,
			filtering: filters.metOnlyTrainingIds.includes(training.id),
			filter: (
				<Checkbox
					label={ t("views.clients.show.care.filters.met_only") }
					checked={ filters.metOnlyTrainingIds.includes(training.id) }
					onChange={ event => toggleMetOnly(training.id, event.currentTarget.checked) }
				/>
			),
			render: (row) => (
				row.met_training_ids.includes(training.id)
					? <CheckIcon color="green" size={ 16 } />
					: <CrossIcon color="red" size={ 16 } />
			),
		}))

		const matchingTagColumns: TableColumn<AttendantTableRow>[] = matchingTagFacets.map(tag => ({
			accessor: `tag_${tag.id}`,
			title: tag.name,
			sortable: true,
			render: (row) => (
				row.met_matching_tag_ids.includes(tag.id)
					? <CheckIcon color="green" size={ 16 } />
					: <CrossIcon color="red" size={ 16 } />
			),
		}))

		return [
			{
				accessor: "name",
				title: t("views.clients.show.care.columns.attendant"),
				sortable: true,
				filtering: filters.name.trim() !== "",
				filter: (
					<ColumnTextFilter
						label={ t("views.clients.show.care.columns.attendant") }
						placeholder={ t("views.clients.show.care.columns.attendant") }
						value={ filters.name }
						onChange={ setNameFilter }
					/>
				),
				render: (row) => (
					<Link href={ Routes.employee(row.slug) }>
						{ row.name }
					</Link>
				),
			},
			{
				accessor: "role",
				title: t("views.clients.show.care.columns.role"),
				sortable: true,
				render: (row) => t(`views.clients.show.care.roles.${row.role}`),
			},
			{
				accessor: "color",
				title: t("views.clients.show.care.columns.color"),
				sortable: false,
				render: (row) => (
					<AttendantColorSwatch
						clientSlug={ client.slug }
						assignmentId={ row.id }
						name={ row.name }
						color={ row.color }
						editable={ canUpdate && client.custom_attendant_colors }
					/>
				),
			},
			{
				accessor: "starts_at",
				title: t("views.clients.show.care.columns.starts"),
				sortable: true,
				filtering: filters.startsAt.start !== "" && filters.startsAt.end !== "",
				filter: ({ close }) => (
					<DateRangeFilterInput
						label={ t("views.clients.show.care.columns.starts") }
						placeholder={ t("views.clients.show.care.columns.starts") }
						value={ filters.startsAt }
						onChange={ setStartsAtFilter }
						close={ close }
					/>
				),
				render: (row) => (
					row.starts_at
						? <DateTimeFormatter>{ row.starts_at }</DateTimeFormatter>
						: "-"
				),
			},
			...trainingColumns,
			...matchingTagColumns,
			...(canUpdate
				? [{
					accessor: "actions",
					title: t("views.clients.show.care.columns.actions"),
					titleClassName: "actionsCell",
					cellsClassName: "actionsCell",
					sortable: false,
					render: (row: AttendantTableRow) => (
						<DeleteButton
							href={ Routes.clientAttendant(client.slug, row.id) }
							label={ row.name }
						/>
					),
				} satisfies TableColumn<AttendantTableRow>]
				: []),
		]
	}, [
		canUpdate,
		client.custom_attendant_colors,
		client.slug,
		filters.metOnlyTrainingIds,
		filters.name,
		filters.startsAt,
		matchingTagFacets,
		setNameFilter,
		setStartsAtFilter,
		t,
		toggleMetOnly,
		trainingFacets,
	])

	return (
		<CollectionPanel
			title={ t("views.clients.show.care.attendants") }
			emptyLabel={ t("views.clients.show.care.empty_attendants") }
			actions={ (
				<Group gap="md">
					{ canUpdate && (
						<CustomAttendantColorsSwitch
							clientSlug={ client.slug }
							enabled={ client.custom_attendant_colors }
						/>
					) }
					<CollectionAddModal
						canUpdate={ canUpdate }
						label={ t("views.clients.show.care.add_attendant") }
					>
						<AssignAttendantForm clientSlug={ client.slug } />
					</CollectionAddModal>
				</Group>
			) }
		>
			<Table.Provider>
				<DataTable
					columns={ columns }
					records={ visibleRows }
					model="client_attendants"
					selectable={ false }
					height="auto"
					emptyState={ (
						<Text size="sm" c="dimmed">
							{ t("views.clients.show.care.empty_attendants") }
						</Text>
					) }
				/>
			</Table.Provider>
		</CollectionPanel>
	)
}
