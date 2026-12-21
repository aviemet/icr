import { router } from "@inertiajs/react"
import { Select, TextInput, Textarea } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Divider, Grid, Group, Stack } from "@/components"
import { DateInput, DateTimeInput } from "@/components/Inputs"
import { Routes } from "@/lib"

interface AppointmentFormProps {
	client: Schema.ClientsShow
	appointment?: Schema.ClientAppointmentsPersisted
	onClose: () => void
}

const STATUS_OPTIONS = [
	{ value: "scheduled", label: "Scheduled" },
	{ value: "completed", label: "Completed" },
	{ value: "cancelled", label: "Cancelled" },
	{ value: "no_show", label: "No Show" },
]

export function AppointmentForm({ client, appointment, onClose }: AppointmentFormProps) {
	const { t } = useTranslation()
	const [appointmentAt, setAppointmentAt] = useState(
		appointment?.appointment_at ? String(appointment.appointment_at) : new Date().toISOString(),
	)
	const [status, setStatus] = useState<string>(appointment?.status ?? "scheduled")
	const [doctorId, setDoctorId] = useState<string | null>(appointment?.doctor_id ?? null)
	const [incidentReportId, setIncidentReportId] = useState<string | null>(appointment?.incident_report_id ?? null)
	const [location, setLocation] = useState(appointment?.location ?? "")
	const [specialty, setSpecialty] = useState(appointment?.specialty ?? "")
	const [followUpOn, setFollowUpOn] = useState(appointment?.follow_up_on ? String(appointment.follow_up_on) : "")
	const [staffReason, setStaffReason] = useState(appointment?.staff_reason ?? "")
	const [staffQuestions, setStaffQuestions] = useState(appointment?.staff_questions ?? "")
	const [staffObservations, setStaffObservations] = useState(appointment?.staff_observations ?? "")
	const [staffAccompaniedBy, setStaffAccompaniedBy] = useState(appointment?.staff_accompanied_by ?? "")
	const [clinicianFindings, setClinicianFindings] = useState(appointment?.clinician_findings ?? "")
	const [clinicianRecommendations, setClinicianRecommendations] = useState(appointment?.clinician_recommendations ?? "")
	const [medicationChanges, setMedicationChanges] = useState(appointment?.medication_changes ?? "")
	const [followUpInstructions, setFollowUpInstructions] = useState(appointment?.follow_up_instructions ?? "")
	const [submitting, setSubmitting] = useState(false)

	const doctorOptions = client.doctors.map(doctor => ({
		value: doctor.id,
		label: doctor.person?.name || doctor.slug,
	}))

	const incidentOptions = client.incident_reports.map(report => ({
		value: report.id,
		label: report.occurred_at ? `${String(report.occurred_at).slice(0, 10)} - Incident` : report.id,
	}))

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault()
		setSubmitting(true)

		const payload = {
			appointment: {
				appointment_at: appointmentAt,
				status,
				doctor_id: doctorId,
				incident_report_id: incidentReportId,
				location,
				specialty,
				follow_up_on: followUpOn || null,
				staff_reason: staffReason,
				staff_questions: staffQuestions,
				staff_observations: staffObservations,
				staff_accompanied_by: staffAccompaniedBy,
				clinician_findings: clinicianFindings,
				clinician_recommendations: clinicianRecommendations,
				medication_changes: medicationChanges,
				follow_up_instructions: followUpInstructions,
			},
		}

		const options = {
			preserveScroll: true,
			onFinish: () => setSubmitting(false),
			onSuccess: () => onClose(),
		}

		if(appointment) {
			router.patch(Routes.clientAppointment(client.slug, appointment.id), payload, options)
		} else {
			router.post(Routes.clientAppointments(client.slug), payload, options)
		}
	}

	return (
		<form onSubmit={ handleSubmit }>
			<Stack gap="md">
				<Grid>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<DateTimeInput
							label={ t("views.clients.show.medical.appointments.appointment_at") }
							value={ appointmentAt || undefined }
							onChange={ value => setAppointmentAt(value ?? "") }
							required
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<Select
							label={ t("views.clients.show.medical.appointments.status") }
							data={ STATUS_OPTIONS }
							value={ status }
							onChange={ value => setStatus(value ?? "scheduled") }
							allowDeselect={ false }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 4 } }>
						<DateInput
							label={ t("views.clients.show.medical.appointments.follow_up_on") }
							value={ followUpOn || null }
							onChange={ value => setFollowUpOn(typeof value === "string" ? value : value instanceof Date ? value.toISOString().slice(0, 10) : "") }
							clearable
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<Select
							label={ t("views.clients.show.medical.appointments.doctor") }
							data={ doctorOptions }
							value={ doctorId }
							onChange={ setDoctorId }
							clearable
							searchable
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<Select
							label={ t("views.clients.show.medical.appointments.incident_report") }
							data={ incidentOptions }
							value={ incidentReportId }
							onChange={ setIncidentReportId }
							clearable
							searchable
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<TextInput
							label={ t("views.clients.show.medical.appointments.location") }
							value={ location }
							onChange={ event => setLocation(event.currentTarget.value) }
						/>
					</Grid.Col>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<TextInput
							label={ t("views.clients.show.medical.appointments.specialty") }
							value={ specialty }
							onChange={ event => setSpecialty(event.currentTarget.value) }
						/>
					</Grid.Col>
				</Grid>

				<Divider label={ t("views.clients.show.medical.appointments.staff_section") } labelPosition="left" />

				<Grid>
					<Grid.Col span={ { xs: 12, sm: 6 } }>
						<TextInput
							label={ t("views.clients.show.medical.appointments.staff_accompanied_by") }
							value={ staffAccompaniedBy }
							onChange={ event => setStaffAccompaniedBy(event.currentTarget.value) }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.medical.appointments.staff_reason") }
							value={ staffReason }
							onChange={ event => setStaffReason(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.medical.appointments.staff_questions") }
							value={ staffQuestions }
							onChange={ event => setStaffQuestions(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.medical.appointments.staff_observations") }
							value={ staffObservations }
							onChange={ event => setStaffObservations(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
				</Grid>

				<Divider label={ t("views.clients.show.medical.appointments.clinician_section") } labelPosition="left" />

				<Grid>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.medical.appointments.clinician_findings") }
							value={ clinicianFindings }
							onChange={ event => setClinicianFindings(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.medical.appointments.clinician_recommendations") }
							value={ clinicianRecommendations }
							onChange={ event => setClinicianRecommendations(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.medical.appointments.medication_changes") }
							value={ medicationChanges }
							onChange={ event => setMedicationChanges(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
					<Grid.Col span={ 12 }>
						<Textarea
							label={ t("views.clients.show.medical.appointments.follow_up_instructions") }
							value={ followUpInstructions }
							onChange={ event => setFollowUpInstructions(event.currentTarget.value) }
							minRows={ 2 }
						/>
					</Grid.Col>
				</Grid>

				<Group justify="flex-end">
					<Button type="button" variant="default" onClick={ onClose }>
						{ t("views.common.cancel") }
					</Button>
					<Button type="submit" loading={ submitting }>
						{ appointment ? t("views.common.save") : t("views.clients.show.medical.appointments.add") }
					</Button>
				</Group>
			</Stack>
		</form>
	)
}
