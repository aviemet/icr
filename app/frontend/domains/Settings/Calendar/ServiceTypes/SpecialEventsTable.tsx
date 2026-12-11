import { useTranslation } from "react-i18next"

import { Group, Modal, Table, DataTable, Text, type TableColumn } from "@/components"
import { EditButton } from "@/components/Button"
import { specialEventAdornments } from "@/features/CalendarSchedule"

import { SERVICE_TYPE_MODAL_WIDTH } from "./ServiceTypeForm"
import * as classes from "./ServiceTypes.css"
import { ServiceTypeSwatch } from "./ServiceTypeSwatch"
import { SPECIAL_EVENTS, type SpecialEventDefinition } from "./specialEventDefinitions"
import { SpecialEventFormModalBody } from "./SpecialEventFormModalBody"

interface SpecialEventsTableProps {
	settings: Schema.Setting
}

export function SpecialEventsTable({ settings }: SpecialEventsTableProps) {
	const { t } = useTranslation()

	const columns: TableColumn<SpecialEventDefinition>[] = [
		{
			accessor: "prefix",
			title: t("views.settings.calendar.special_events_column_name"),
			render: (definition) => {
				const adornments = specialEventAdornments(settings, definition.prefix)

				return (
					<Group gap="sm">
						<ServiceTypeSwatch
							serviceType={ {
								color: definition.color,
								border_left_color: adornments.borderLeftColor,
								bar_left_color: adornments.barLeftColor,
								bar_right_color: adornments.barRightColor,
							} }
						/>
						<Text fw={ 500 }>{ t(definition.labelKey) }</Text>
					</Group>
				)
			},
		},
		{
			accessor: "descriptionKey",
			title: t("views.settings.calendar.special_events_column_description"),
			render: (definition) => <Text size="sm" c="dimmed">{ t(definition.descriptionKey) }</Text>,
		},
		{
			accessor: "actions",
			title: t("views.settings.calendar.service_types_column_actions"),
			textAlign: "left",
			titleClassName: "actionsCell",
			cellsClassName: "actionsCell",
			render: (definition) => (
				<Modal
					size={ SERVICE_TYPE_MODAL_WIDTH }
					title={ t("views.settings.calendar.special_events_form_title", { name: t(definition.labelKey) }) }
					trigger={ <EditButton label={ t(definition.labelKey) } /> }
				>
					<SpecialEventFormModalBody
						definition={ definition }
						title={ t(definition.labelKey) }
						settings={ settings }
					/>
				</Modal>
			),
		},
	]

	return (
		<Table.Provider>
			<DataTable
				classNames={ { table: classes.table } }
				columns={ columns }
				records={ SPECIAL_EVENTS }
				selectable={ false }
				height="auto"
			/>
		</Table.Provider>
	)
}
