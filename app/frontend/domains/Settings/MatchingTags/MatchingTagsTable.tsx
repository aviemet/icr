import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import {
	Badge,
	DataTable,
	Group,
	Modal,
	Stack,
	Table,
	Text,
	type TableColumn,
} from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import { Routes } from "@/lib"

import { MatchingTagFormModalBody } from "./MatchingTagFormModalBody"

interface MatchingTagsTableProps {
	matchingTags: Schema.MatchingTagsIndex[]
}

export function MatchingTagsTable({ matchingTags }: MatchingTagsTableProps) {
	const { t } = useTranslation()

	const columns: TableColumn<Schema.MatchingTagsIndex>[] = [
		{
			accessor: "name",
			title: t("views.settings.matching_tags.column_name"),
			render: (matchingTag) => (
				<Stack gap={ 2 }>
					<Group gap="sm">
						<Text fw={ 500 }>{ matchingTag.name }</Text>
						{ !matchingTag.active && (
							<Badge size="sm" variant="outline" color="gray">
								{ t("views.settings.matching_tags.archived_badge") }
							</Badge>
						) }
					</Group>
					{ matchingTag.description && (
						<Text size="xs" c="dimmed">{ matchingTag.description }</Text>
					) }
				</Stack>
			),
		},
		{
			accessor: "clients_count",
			title: t("views.settings.matching_tags.column_clients"),
		},
		{
			accessor: "employees_count",
			title: t("views.settings.matching_tags.column_employees"),
		},
		{
			accessor: "actions",
			title: t("views.settings.matching_tags.column_actions"),
			textAlign: "left",
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			render: (matchingTag) => {
				const inUse = matchingTag.clients_count > 0 || matchingTag.employees_count > 0

				return (
					<Group gap="xs" justify="flex-start" wrap="nowrap">
						<Modal
							title={ t("views.settings.matching_tags.form_title_edit") }
							trigger={ <EditButton label={ matchingTag.name } /> }
						>
							<MatchingTagFormModalBody matchingTag={ matchingTag } />
						</Modal>
						{ matchingTag.active && (
							<DeleteButton
								label={ matchingTag.name }
								confirmMessage={ t(
									inUse
										? "views.settings.matching_tags.remove_confirm_archive"
										: "views.settings.matching_tags.remove_confirm_delete",
									{ name: matchingTag.name },
								) }
								onDelete={ () => router.delete(Routes.settingsMatchingTag(matchingTag.slug), { preserveScroll: true }) }
							/>
						) }
					</Group>
				)
			},
		},
	]

	return (
		<Table.Provider>
			<DataTable
				columns={ columns }
				records={ matchingTags }
				selectable={ false }
				height="auto"
				emptyState={ (
					<Text size="sm" c="dimmed">
						{ t("views.settings.matching_tags.empty") }
					</Text>
				) }
			/>
		</Table.Provider>
	)
}
