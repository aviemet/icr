import { router } from "@inertiajs/react"
import { Modal, SegmentedControl, Table } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Badge, Button, Group, Stack, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { EditIcon, PlusIcon, TrashIcon } from "@/components/Icons"
import { FormBand } from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

import { ServiceLogForm } from "./ServiceLogForm"

interface ServiceLogsPanelProps {
	client: Schema.ClientsShow
}

const LOG_TYPE_LABELS: Record<string, string> = {
	client_connect: "Client Connect",
	qa: "QA",
	assessment: "Assessment",
}

const STATUS_COLORS: Record<string, string> = {
	open: "blue",
	completed: "green",
	follow_up_needed: "orange",
}

export function ServiceLogsPanel({ client }: ServiceLogsPanelProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const canUpdate = can("clients", "update")
	const [filter, setFilter] = useState("all")
	const [createOpen, setCreateOpen] = useState(false)
	const [editingLog, setEditingLog] = useState<Schema.ClientServiceLogsPersisted | null>(null)

	const filteredLogs = filter === "all"
		? client.service_logs
		: client.service_logs.filter(log => log.log_type === filter)

	const handleDelete = (log: Schema.ClientServiceLogsPersisted) => {
		router.delete(Routes.clientServiceLog(client.slug, log.id), { preserveScroll: true })
	}

	return (
		<>
			<FormBand
				title={ t("views.clients.show.service_planning.logs_title") }
				description={ t("views.clients.show.service_planning.logs_description") }
				actions={ canUpdate
					? (
						<Button
							size="xs"
							variant="light"
							leftSection={ <PlusIcon size={ 14 } /> }
							onClick={ () => setCreateOpen(true) }
						>
							{ t("views.clients.show.service_planning.add_log") }
						</Button>
					)
					: undefined }
			>
				<Stack gap="sm">
					<Group>
						<SegmentedControl
							size="xs"
							value={ filter }
							onChange={ setFilter }
							data={ [
								{ value: "all", label: "All" },
								{ value: "client_connect", label: "Client Connect" },
								{ value: "qa", label: "QA" },
								{ value: "assessment", label: "Assessments" },
							] }
						/>
					</Group>

					{ filteredLogs.length === 0
						? (
							<Text size="sm" c="dimmed">{ t("views.clients.show.service_planning.logs_empty") }</Text>
						)
						: (
							<Table striped highlightOnHover>
								<Table.Thead>
									<Table.Tr>
										<Table.Th>{ t("views.clients.show.service_planning.occurred_on") }</Table.Th>
										<Table.Th>{ t("views.clients.show.service_planning.log_type") }</Table.Th>
										<Table.Th>{ t("views.clients.show.service_planning.log_title") }</Table.Th>
										<Table.Th>{ t("views.clients.show.service_planning.status") }</Table.Th>
										{ canUpdate && <Table.Th>{ t("views.common.actions") }</Table.Th> }
									</Table.Tr>
								</Table.Thead>
								<Table.Tbody>
									{ filteredLogs.map(log => (
										<Table.Tr key={ log.id }>
											<Table.Td><DateTimeFormatter>{ log.occurred_on }</DateTimeFormatter></Table.Td>
											<Table.Td>
												<Badge size="xs" variant="outline">
													{ LOG_TYPE_LABELS[log.log_type] ?? log.log_type }
												</Badge>
											</Table.Td>
											<Table.Td>
												<Text size="sm" fw={ 500 }>{ log.title }</Text>
												{ log.summary && <Text size="xs" c="dimmed">{ log.summary }</Text> }
												{ log.action_items && <Text size="xs">{ log.action_items }</Text> }
											</Table.Td>
											<Table.Td>
												<Badge size="xs" color={ STATUS_COLORS[log.status] ?? "gray" } variant="light">
													{ log.status.replace("_", " ") }
												</Badge>
											</Table.Td>
											{ canUpdate && (
												<Table.Td>
													<Group gap="xs">
														<ActionIcon size="sm" variant="subtle" aria-label={ t("views.common.edit") } onClick={ () => setEditingLog(log) }>
															<EditIcon size={ 14 } />
														</ActionIcon>
														<ActionIcon size="sm" variant="subtle" color="red" aria-label={ t("views.common.remove") } onClick={ () => handleDelete(log) }>
															<TrashIcon size={ 14 } />
														</ActionIcon>
													</Group>
												</Table.Td>
											) }
										</Table.Tr>
									)) }
								</Table.Tbody>
							</Table>
						) }
				</Stack>
			</FormBand>

			<Modal
				opened={ createOpen }
				onClose={ () => setCreateOpen(false) }
				title={ t("views.clients.show.service_planning.form_title_create") }
				size="lg"
			>
				<ServiceLogForm clientSlug={ client.slug } onClose={ () => setCreateOpen(false) } />
			</Modal>

			<Modal
				opened={ editingLog !== null }
				onClose={ () => setEditingLog(null) }
				title={ t("views.clients.show.service_planning.form_title_edit") }
				size="lg"
			>
				{ editingLog && (
					<ServiceLogForm
						clientSlug={ client.slug }
						serviceLog={ editingLog }
						onClose={ () => setEditingLog(null) }
					/>
				) }
			</Modal>
		</>
	)
}
