import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import {
	Badge,
	Box,
	Group,
	Modal,
	Text,
	type TableColumn,
	Table,
	DataTable,
} from "@/components"
import { DeleteButton, EditButton } from "@/components/Button"
import { Routes } from "@/lib"

import { SERVICE_TYPE_MODAL_WIDTH } from "./ServiceTypeForm"
import { ServiceTypeFormModalBody } from "./ServiceTypeFormModalBody"
import { removalMessageKey } from "./serviceTypeRemoval"
import * as classes from "./ServiceTypes.css"
import { ServiceTypeSwatch } from "./ServiceTypeSwatch"

interface ServiceTypesTableProps {
	serviceTypes: Schema.ServiceTypesIndex[]
}

export function ServiceTypesTable({ serviceTypes }: ServiceTypesTableProps) {
	const { t } = useTranslation()

	const handleDelete = (slug: string) => {
		router.delete(Routes.settingsServiceType(slug), {
			preserveScroll: true,
		})
	}

	const columns: TableColumn<Schema.ServiceTypesIndex>[] = [
		{
			accessor: "name",
			title: t("views.settings.calendar.service_types_column_name"),
			render: (serviceType) => (
				<Group gap="sm">
					<ServiceTypeSwatch serviceType={ serviceType } />
					<Text fw={ 500 }>{ serviceType.name }</Text>
					{ Boolean(serviceType.system) && (
						<Badge size="sm" variant="light" color="gray">
							{ t("views.settings.calendar.service_types_system_badge") }
						</Badge>
					) }
					{ !serviceType.active && (
						<Badge size="sm" variant="outline" color="gray">
							{ t("views.settings.calendar.service_types_inactive_badge") }
						</Badge>
					) }
				</Group>
			),
		},
		{
			accessor: "flags",
			title: t("views.settings.calendar.service_types_column_flags"),
			render: (serviceType) => (
				<Box className={ classes.flagList }>
					{ serviceType.assignable && <Badge size="xs" variant="light">{ t("views.settings.calendar.service_types_flag_assignable") }</Badge> }
					{ serviceType.billable && <Badge size="xs" variant="light">{ t("views.settings.calendar.service_types_flag_billable") }</Badge> }
					{ serviceType.counts_toward_coverage && <Badge size="xs" variant="light">{ t("views.settings.calendar.service_types_flag_counts_toward_coverage") }</Badge> }
					{ serviceType.payable && <Badge size="xs" variant="light">{ t("views.settings.calendar.service_types_flag_payable") }</Badge> }
					{ serviceType.requires_notes && <Badge size="xs" variant="light">{ t("views.settings.calendar.service_types_flag_notes") }</Badge> }
					{ serviceType.allows_shift_notes && <Badge size="xs" variant="light">{ t("views.settings.calendar.service_types_flag_shift_notes") }</Badge> }
					{ serviceType.tracks_mileage && <Badge size="xs" variant="light">{ t("views.settings.calendar.service_types_flag_mileage") }</Badge> }
				</Box>
			),
		},
		{
			accessor: "actions",
			title: t("views.settings.calendar.service_types_column_actions"),
			textAlign: "left",
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			render: (serviceType) => {
				const slug = serviceType.slug

				return (
					<Group gap="xs" justify="flex-start" wrap="nowrap">
						{ slug && (
							<Modal
								size={ SERVICE_TYPE_MODAL_WIDTH }
								title={ t("views.settings.calendar.service_types_form_title_edit") }
								trigger={ <EditButton label={ serviceType.name } /> }
							>
								<ServiceTypeFormModalBody serviceType={ serviceType } />
							</Modal>
						) }
						{ !serviceType.system && slug && (
							<DeleteButton
								label={ serviceType.name }
								confirmMessage={ t(removalMessageKey(serviceType), { name: serviceType.name }) }
								onDelete={ () => handleDelete(slug) }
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
				classNames={ { table: classes.table } }
				columns={ columns }
				records={ serviceTypes }
				selectable={ false }
				height="auto"
				emptyState={ (
					<Text size="sm" c="dimmed">
						{ t("views.settings.calendar.service_types_empty") }
					</Text>
				) }
			/>
		</Table.Provider>
	)
}
