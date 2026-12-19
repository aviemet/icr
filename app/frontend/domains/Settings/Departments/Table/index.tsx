import { router } from "@inertiajs/react"
import { useQueryClient } from "@tanstack/react-query"

import { Group, Link, Presence, Text } from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import { ReorderableRows } from "@/domains/Settings/ReorderableRows"
import * as reorderClasses from "@/domains/Settings/ReorderableRows.css"
import { SettingsTablePaper } from "@/domains/Settings/SettingsTablePaper"
import { Routes } from "@/lib"

interface DepartmentTableProps {
	records: Schema.EmployeeDepartmentsIndex[]
}

export function DepartmentTable({ records }: DepartmentTableProps) {
	const queryClient = useQueryClient()

	const handleReorder = (reorderedDepartments: Schema.EmployeeDepartmentsIndex[]) => {
		router.patch(Routes.reorderSettingsDepartments(), {
			ids: reorderedDepartments.map(department => department.id),
		}, {
			preserveScroll: true,
			onSuccess: () => {
				void queryClient.invalidateQueries({ queryKey: ["departments"] })
				void queryClient.invalidateQueries({ queryKey: ["job_titles"] })
			},
		})
	}

	return (
		<SettingsTablePaper>
			<ReorderableRows
				records={ records }
				droppableId="settings-departments"
				gridTemplateColumns="3rem minmax(10rem, 1fr) minmax(14rem, 2fr) 8rem"
				header={ (
					<>
						<div className={ reorderClasses.headerCell } />
						<div className={ reorderClasses.headerCell }>Name</div>
						<div className={ reorderClasses.headerCell }>Description</div>
						<div className={ reorderClasses.headerCell } style={ { textAlign: "center" } }>Actions</div>
					</>
				) }
				emptyState={ (
					<div className={ reorderClasses.emptyState }>
						<Text size="sm" c="dimmed">
							No departments yet. Create one to get started.
						</Text>
					</div>
				) }
				onReorder={ handleReorder }
				renderRow={ (department, handle) => {
					const slug = String(department.slug ?? "")
					const name = String(department.name ?? "")

					return (
						<>
							<div className={ reorderClasses.cell }>{ handle }</div>
							<div className={ reorderClasses.cell }>
								<Link href={ Routes.settingsDepartment(slug) }>
									<Text fw={ 500 } span>{ name }</Text>
								</Link>
							</div>
							<div className={ reorderClasses.cell }>
								<Presence>
									{ department.description
										? <Text size="sm" lineClamp={ 2 }>{ String(department.description) }</Text>
										: null }
								</Presence>
							</div>
							<div className={ reorderClasses.cell }>
								<Group gap="xs" wrap="nowrap" justify="center">
									<EditButton
										href={ Routes.editSettingsDepartment(slug) }
										label={ name }
									/>
									<DeleteButton
										href={ Routes.settingsDepartment(slug) }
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
