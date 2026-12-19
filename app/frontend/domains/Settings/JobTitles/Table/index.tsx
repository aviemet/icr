import { router } from "@inertiajs/react"
import { useQueryClient } from "@tanstack/react-query"
import { useMemo } from "react"

import { Group, Link, Presence, Text } from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import { GroupedReorderableRows, type ReorderableRowGroup } from "@/domains/Settings/GroupedReorderableRows"
import * as reorderClasses from "@/domains/Settings/ReorderableRows.css"
import { SettingsTablePaper } from "@/domains/Settings/SettingsTablePaper"
import { Routes } from "@/lib"

interface JobTitleTableProps {
	records: Schema.EmployeeJobTitlesIndex[]
}

const UNGROUPED_ID = "ungrouped"
const UNGROUPED_LABEL = "Other"

function groupJobTitleRows(
	records: Schema.EmployeeJobTitlesIndex[],
): ReorderableRowGroup<Schema.EmployeeJobTitlesIndex>[] {
	const grouped = new Map<string, {
		id: string
		label: string
		departmentPosition: number
		records: Schema.EmployeeJobTitlesIndex[]
	}>()

	for(const jobTitle of records) {
		const groupId = jobTitle.department_id ?? UNGROUPED_ID
		const label = jobTitle.department?.name || UNGROUPED_LABEL
		const departmentPosition = jobTitle.department?.position ?? Number.POSITIVE_INFINITY
		const existing = grouped.get(groupId)

		if(existing) {
			existing.records.push(jobTitle)
		} else {
			grouped.set(groupId, {
				id: groupId,
				label,
				departmentPosition,
				records: [jobTitle],
			})
		}
	}

	return [...grouped.values()]
		.sort((left, right) => {
			if(left.id === UNGROUPED_ID) return 1
			if(right.id === UNGROUPED_ID) return -1
			if(left.departmentPosition !== right.departmentPosition) {
				return left.departmentPosition - right.departmentPosition
			}
			return left.label.localeCompare(right.label)
		})
		.map(({ id, label, records: groupRecords }) => ({
			id,
			label,
			records: [...groupRecords].sort((left, right) => {
				if(left.position !== right.position) return left.position - right.position
				return left.name.localeCompare(right.name)
			}),
		}))
}

export function JobTitleTable({ records }: JobTitleTableProps) {
	const queryClient = useQueryClient()
	const groups = useMemo(() => groupJobTitleRows(records), [records])

	const handleReorderGroup = (_groupId: string, reorderedJobTitles: Schema.EmployeeJobTitlesIndex[]) => {
		router.patch(Routes.reorderSettingsJobTitles(), {
			ids: reorderedJobTitles.map(jobTitle => jobTitle.id),
		}, {
			preserveScroll: true,
			onSuccess: () => {
				void queryClient.invalidateQueries({ queryKey: ["job_titles"] })
			},
		})
	}

	return (
		<SettingsTablePaper>
			<GroupedReorderableRows
				groups={ groups }
				gridTemplateColumns="3rem minmax(10rem, 1fr) minmax(14rem, 2fr) 8rem"
				header={ (
					<>
						<div className={ reorderClasses.headerCell } />
						<div className={ reorderClasses.headerCell }>Title</div>
						<div className={ reorderClasses.headerCell }>Description</div>
						<div className={ reorderClasses.headerCell } style={ { textAlign: "center" } }>Actions</div>
					</>
				) }
				emptyState={ (
					<div className={ reorderClasses.emptyState }>
						<Text size="sm" c="dimmed">
							No job titles yet. Create one to get started.
						</Text>
					</div>
				) }
				onReorderGroup={ handleReorderGroup }
				renderRow={ (jobTitle, handle) => {
					const slug = String(jobTitle.slug ?? "")
					const name = String(jobTitle.name ?? "")

					return (
						<>
							<div className={ reorderClasses.cell }>{ handle }</div>
							<div className={ reorderClasses.cell }>
								<Link href={ Routes.settingsJobTitle(slug) }>
									<Text fw={ 500 } span>{ name }</Text>
								</Link>
							</div>
							<div className={ reorderClasses.cell }>
								<Presence>
									{ jobTitle.description
										? <Text size="sm" lineClamp={ 2 }>{ String(jobTitle.description) }</Text>
										: null }
								</Presence>
							</div>
							<div className={ reorderClasses.cell }>
								<Group gap="xs" wrap="nowrap" justify="center">
									<EditButton
										href={ Routes.editSettingsJobTitle(slug) }
										label={ name }
									/>
									<DeleteButton
										href={ Routes.settingsJobTitle(slug) }
										label={ name }
									/>
								</Group>
							</div>
						</>
					)
				} }
			/>
		</SettingsTablePaper>
	)
}
