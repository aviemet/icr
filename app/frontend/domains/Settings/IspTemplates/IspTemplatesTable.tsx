import { router } from "@inertiajs/react"
import { Table } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { ActionIcon, Badge, Group, Link, Text } from "@/components"
import { EditIcon, TrashIcon } from "@/components/Icons"
import { Routes } from "@/lib"

interface IspTemplatesTableProps {
	ispTemplates: Schema.IspTemplatesIndex[]
}

export function IspTemplatesTable({ ispTemplates }: IspTemplatesTableProps) {
	const { t } = useTranslation()

	const handleRemove = (template: Schema.IspTemplatesIndex) => {
		router.delete(Routes.settingsIspTemplate(template.slug), { preserveScroll: true })
	}

	if(ispTemplates.length === 0) {
		return <Text size="sm" c="dimmed">{ t("views.settings.isp_templates.empty") }</Text>
	}

	return (
		<Table striped highlightOnHover>
			<Table.Thead>
				<Table.Tr>
					<Table.Th>{ t("views.settings.isp_templates.column_name") }</Table.Th>
					<Table.Th>{ t("views.settings.isp_templates.column_cadence") }</Table.Th>
					<Table.Th>{ t("views.settings.isp_templates.column_objectives") }</Table.Th>
					<Table.Th>{ t("views.settings.isp_templates.column_plans") }</Table.Th>
					<Table.Th>{ t("views.settings.isp_templates.column_actions") }</Table.Th>
				</Table.Tr>
			</Table.Thead>
			<Table.Tbody>
				{ ispTemplates.map(template => (
					<Table.Tr key={ template.id }>
						<Table.Td>
							<Group gap="xs">
								<Link href={ Routes.editSettingsIspTemplate(template.slug) } fw={ 500 }>
									{ template.name }
								</Link>
								{ !template.active && (
									<Badge size="xs" color="gray" variant="light">
										{ t("views.settings.isp_templates.archived_badge") }
									</Badge>
								) }
							</Group>
							{ template.description && (
								<Text size="xs" c="dimmed">{ template.description }</Text>
							) }
						</Table.Td>
						<Table.Td>{ template.review_cadence.replace("_", " ") }</Table.Td>
						<Table.Td>{ template.isp_template_objectives.length }</Table.Td>
						<Table.Td>{ template.client_isps_count }</Table.Td>
						<Table.Td>
							<Group gap="xs">
								<ActionIcon
									component={ Link }
									href={ Routes.editSettingsIspTemplate(template.slug) }
									size="sm"
									variant="subtle"
									aria-label={ t("views.common.edit") }
								>
									<EditIcon size={ 14 } />
								</ActionIcon>
								<ActionIcon
									size="sm"
									variant="subtle"
									color="red"
									aria-label={ t("views.common.remove") }
									onClick={ () => handleRemove(template) }
								>
									<TrashIcon size={ 14 } />
								</ActionIcon>
							</Group>
						</Table.Td>
					</Table.Tr>
				)) }
			</Table.Tbody>
		</Table>
	)
}
