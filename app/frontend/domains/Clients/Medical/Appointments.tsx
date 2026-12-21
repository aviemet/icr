import { router } from "@inertiajs/react"
import { Modal } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Badge, Button, Divider, Grid, Group, Link, Paper, Stack, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { EditIcon, PlusIcon, TrashIcon } from "@/components/Icons"
import { FormBand } from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

import { AppointmentForm } from "./AppointmentForm"

interface MedicalAppointmentsProps {
	client: Schema.ClientsShow
}

const STATUS_COLORS: Record<string, string> = {
	scheduled: "blue",
	completed: "green",
	cancelled: "gray",
	no_show: "red",
}

export function MedicalAppointments({ client }: MedicalAppointmentsProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const canUpdate = can("clients", "update")
	const [createOpen, setCreateOpen] = useState(false)
	const [editingAppointment, setEditingAppointment] = useState<Schema.ClientAppointmentsPersisted | null>(null)

	const handleDelete = (appointment: Schema.ClientAppointmentsPersisted) => {
		router.delete(Routes.clientAppointment(client.slug, appointment.id), { preserveScroll: true })
	}

	return (
		<>
			<FormBand
				title={ t("views.clients.show.medical.appointments.title") }
				description={ t("views.clients.show.medical.appointments.description") }
				actions={ canUpdate
					? (
						<Button
							size="xs"
							variant="light"
							leftSection={ <PlusIcon size={ 14 } /> }
							onClick={ () => setCreateOpen(true) }
						>
							{ t("views.clients.show.medical.appointments.add") }
						</Button>
					)
					: undefined }
			>
				{ client.appointments.length === 0
					? (
						<Text size="sm" c="dimmed">{ t("views.clients.show.medical.appointments.empty") }</Text>
					)
					: (
						<Stack gap="md">
							{ client.appointments.map(appointment => (
								<Paper key={ appointment.id } withBorder p="md" radius="sm">
									<Stack gap="sm">
										<Group justify="space-between" align="flex-start">
											<Stack gap={ 4 }>
												<Group gap="xs">
													<Text fw={ 600 }>
														<DateTimeFormatter format="dateTimeShort">{ appointment.appointment_at }</DateTimeFormatter>
													</Text>
													<Badge size="xs" color={ STATUS_COLORS[appointment.status] ?? "gray" } variant="light">
														{ appointment.status.replace("_", " ") }
													</Badge>
													{ appointment.specialty && (
														<Badge size="xs" variant="outline">{ appointment.specialty }</Badge>
													) }
												</Group>
												<Group gap="md">
													{ appointment.doctor && (
														<Text size="xs" c="dimmed">
															{ t("views.clients.show.medical.appointments.doctor") }:{ " " }
															<Link href={ Routes.doctor(appointment.doctor.slug) }>
																{ appointment.doctor.person?.name || appointment.doctor.slug }
															</Link>
														</Text>
													) }
													{ appointment.incident_report && (
														<Text size="xs" c="dimmed">
															{ t("views.clients.show.medical.appointments.incident_report") }:{ " " }
															<Link href={ Routes.incidentReport(appointment.incident_report.id) }>
																{ t("views.clients.show.medical.appointments.view_incident") }
															</Link>
														</Text>
													) }
													{ appointment.location && (
														<Text size="xs" c="dimmed">{ appointment.location }</Text>
													) }
												</Group>
											</Stack>
											{ canUpdate && (
												<Group gap="xs">
													<ActionIcon
														size="sm"
														variant="subtle"
														aria-label={ t("views.common.edit") }
														onClick={ () => setEditingAppointment(appointment) }
													>
														<EditIcon size={ 14 } />
													</ActionIcon>
													<ActionIcon
														size="sm"
														variant="subtle"
														color="red"
														aria-label={ t("views.common.remove") }
														onClick={ () => handleDelete(appointment) }
													>
														<TrashIcon size={ 14 } />
													</ActionIcon>
												</Group>
											) }
										</Group>

										<Grid>
											<Grid.Col span={ { xs: 12, sm: 6 } }>
												<Divider label={ t("views.clients.show.medical.appointments.staff_section") } labelPosition="left" mb="xs" />
												<Stack gap={ 4 }>
													{ appointment.staff_reason && (
														<Text size="sm"><Text span fw={ 500 }>{ t("views.clients.show.medical.appointments.staff_reason") }: </Text>{ appointment.staff_reason }</Text>
													) }
													{ appointment.staff_questions && (
														<Text size="sm"><Text span fw={ 500 }>{ t("views.clients.show.medical.appointments.staff_questions") }: </Text>{ appointment.staff_questions }</Text>
													) }
													{ appointment.staff_observations && (
														<Text size="sm"><Text span fw={ 500 }>{ t("views.clients.show.medical.appointments.staff_observations") }: </Text>{ appointment.staff_observations }</Text>
													) }
													{ appointment.staff_accompanied_by && (
														<Text size="xs" c="dimmed">{ t("views.clients.show.medical.appointments.staff_accompanied_by") }: { appointment.staff_accompanied_by }</Text>
													) }
												</Stack>
											</Grid.Col>
											<Grid.Col span={ { xs: 12, sm: 6 } }>
												<Divider label={ t("views.clients.show.medical.appointments.clinician_section") } labelPosition="left" mb="xs" />
												<Stack gap={ 4 }>
													{ appointment.clinician_findings && (
														<Text size="sm"><Text span fw={ 500 }>{ t("views.clients.show.medical.appointments.clinician_findings") }: </Text>{ appointment.clinician_findings }</Text>
													) }
													{ appointment.clinician_recommendations && (
														<Text size="sm"><Text span fw={ 500 }>{ t("views.clients.show.medical.appointments.clinician_recommendations") }: </Text>{ appointment.clinician_recommendations }</Text>
													) }
													{ appointment.medication_changes && (
														<Text size="sm"><Text span fw={ 500 }>{ t("views.clients.show.medical.appointments.medication_changes") }: </Text>{ appointment.medication_changes }</Text>
													) }
													{ appointment.follow_up_instructions && (
														<Text size="sm"><Text span fw={ 500 }>{ t("views.clients.show.medical.appointments.follow_up_instructions") }: </Text>{ appointment.follow_up_instructions }</Text>
													) }
												</Stack>
											</Grid.Col>
										</Grid>
									</Stack>
								</Paper>
							)) }
						</Stack>
					) }
			</FormBand>

			<Modal
				opened={ createOpen }
				onClose={ () => setCreateOpen(false) }
				title={ t("views.clients.show.medical.appointments.form_title_create") }
				size="xl"
			>
				<AppointmentForm client={ client } onClose={ () => setCreateOpen(false) } />
			</Modal>

			<Modal
				opened={ editingAppointment !== null }
				onClose={ () => setEditingAppointment(null) }
				title={ t("views.clients.show.medical.appointments.form_title_edit") }
				size="xl"
			>
				{ editingAppointment && (
					<AppointmentForm
						client={ client }
						appointment={ editingAppointment }
						onClose={ () => setEditingAppointment(null) }
					/>
				) }
			</Modal>
		</>
	)
}
