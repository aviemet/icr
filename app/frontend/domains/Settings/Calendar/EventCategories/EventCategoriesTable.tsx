import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import {
	Badge,
	Button,
	DataTable,
	Group,
	Modal,
	Stack,
	Table,
	Text,
	type TableColumn,
} from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import { Switch } from "@/components/Inputs"
import { Routes } from "@/lib"

import { EventCategoryFormModalBody } from "./EventCategoryFormModalBody"

interface EventCategoriesTableProps {
	categories: Schema.Category[]
}

export function EventCategoriesTable({ categories }: EventCategoriesTableProps) {
	const { t } = useTranslation()

	const patchCategory = (slug: string, category: Partial<Pick<Schema.Category, "active" | "counts_toward_coverage">>) => {
		router.patch(Routes.settingsEventCategory(slug), { category }, { preserveScroll: true })
	}

	const columns: TableColumn<Schema.Category>[] = [
		{
			accessor: "name",
			title: t("views.settings.calendar.event_categories_column_name"),
			render: (category) => (
				<Stack gap={ 2 }>
					<Group gap="sm">
						<Text fw={ 500 } c={ category.active ? undefined : "dimmed" }>{ category.name }</Text>
						{ category.system && (
							<Badge size="sm" variant="light" color="gray">
								{ t("views.settings.calendar.event_categories_system_badge") }
							</Badge>
						) }
						{ !category.active && (
							<Badge size="sm" variant="outline" color="gray">
								{ t("views.settings.calendar.event_categories_inactive_badge") }
							</Badge>
						) }
					</Group>
					{ category.description && <Text size="xs" c="dimmed">{ category.description }</Text> }
				</Stack>
			),
		},
		{
			accessor: "counts_toward_coverage",
			title: t("views.settings.calendar.event_categories_column_coverage"),
			render: (category) => (
				<Switch
					aria-label={ t("views.settings.calendar.event_categories_counts_toward_coverage_aria", { name: category.name }) }
					checked={ category.counts_toward_coverage }
					disabled={ !category.active }
					onChange={ (event) => category.slug && patchCategory(category.slug, { counts_toward_coverage: event.currentTarget.checked }) }
				/>
			),
		},
		{
			accessor: "actions",
			title: t("views.settings.calendar.event_categories_column_actions"),
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			render: (category) => {
				const slug = category.slug
				if(category.system || !slug) return null

				if(!category.active) {
					return (
						<Group gap="xs" justify="center" wrap="nowrap">
							<Button size="xs" variant="subtle" onClick={ () => patchCategory(slug, { active: true }) }>
								{ t("views.settings.calendar.event_categories_restore") }
							</Button>
						</Group>
					)
				}

				return (
					<Group gap="xs" justify="center" wrap="nowrap">
						<Modal
							title={ t("views.settings.calendar.event_categories_form_title_edit") }
							trigger={ <EditButton label={ category.name } /> }
						>
							<EventCategoryFormModalBody category={ category } />
						</Modal>
						<DeleteButton
							label={ category.name }
							onDelete={ () => router.delete(Routes.settingsEventCategory(slug), { preserveScroll: true }) }
						/>
					</Group>
				)
			},
		},
	]

	return (
		<Table.Provider>
			<DataTable
				columns={ columns }
				records={ categories }
				selectable={ false }
				height="auto"
				emptyState={ (
					<Text size="sm" c="dimmed">
						{ t("views.settings.calendar.event_categories_empty") }
					</Text>
				) }
			/>
		</Table.Provider>
	)
}
