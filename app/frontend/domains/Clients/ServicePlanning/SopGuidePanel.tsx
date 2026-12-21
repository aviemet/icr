import { router } from "@inertiajs/react"
import { Textarea } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Grid, Group, Stack, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { DateInput } from "@/components/Inputs"
import { FormBand } from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface SopGuidePanelProps {
	client: Schema.ClientsShow
}

export function SopGuidePanel({ client }: SopGuidePanelProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const canUpdate = can("clients", "update")
	const guide = client.sop_guide

	const [editing, setEditing] = useState(false)
	const [reviewedOn, setReviewedOn] = useState(guide?.reviewed_on ? String(guide.reviewed_on) : "")
	const [routines, setRoutines] = useState(guide?.routines ?? "")
	const [transfers, setTransfers] = useState(guide?.transfers ?? "")
	const [devices, setDevices] = useState(guide?.devices ?? "")
	const [emergencyPacks, setEmergencyPacks] = useState(guide?.emergency_packs ?? "")
	const [additionalNotes, setAdditionalNotes] = useState(guide?.additional_notes ?? "")
	const [submitting, setSubmitting] = useState(false)

	const handleSubmit = (event: React.FormEvent) => {
		event.preventDefault()
		setSubmitting(true)

		router.patch(
			Routes.clientSopGuide(client.slug),
			{
				sop_guide: {
					reviewed_on: reviewedOn || null,
					routines,
					transfers,
					devices,
					emergency_packs: emergencyPacks,
					additional_notes: additionalNotes,
				},
			},
			{
				preserveScroll: true,
				onFinish: () => setSubmitting(false),
				onSuccess: () => setEditing(false),
			},
		)
	}

	return (
		<FormBand
			title={ t("views.clients.show.service_planning.sop_title") }
			description={ t("views.clients.show.service_planning.sop_description") }
			actions={ canUpdate && !editing
				? (
					<Button size="xs" variant="light" onClick={ () => setEditing(true) }>
						{ t("views.common.edit") }
					</Button>
				)
				: undefined }
		>
			{ editing
				? (
					<form onSubmit={ handleSubmit }>
						<Stack gap="md">
							<Grid>
								<Grid.Col span={ { xs: 12, sm: 6, md: 4 } }>
									<DateInput
										label={ t("views.clients.show.service_planning.reviewed_on") }
										value={ reviewedOn || null }
										onChange={ value => setReviewedOn(typeof value === "string" ? value : value instanceof Date ? value.toISOString().slice(0, 10) : "") }
										clearable
									/>
								</Grid.Col>
								<Grid.Col span={ 12 }>
									<Textarea
										label={ t("views.clients.show.service_planning.routines") }
										value={ routines }
										onChange={ event => setRoutines(event.currentTarget.value) }
										minRows={ 3 }
									/>
								</Grid.Col>
								<Grid.Col span={ 12 }>
									<Textarea
										label={ t("views.clients.show.service_planning.transfers") }
										value={ transfers }
										onChange={ event => setTransfers(event.currentTarget.value) }
										minRows={ 3 }
									/>
								</Grid.Col>
								<Grid.Col span={ 12 }>
									<Textarea
										label={ t("views.clients.show.service_planning.devices") }
										value={ devices }
										onChange={ event => setDevices(event.currentTarget.value) }
										minRows={ 3 }
									/>
								</Grid.Col>
								<Grid.Col span={ 12 }>
									<Textarea
										label={ t("views.clients.show.service_planning.emergency_packs") }
										value={ emergencyPacks }
										onChange={ event => setEmergencyPacks(event.currentTarget.value) }
										minRows={ 3 }
									/>
								</Grid.Col>
								<Grid.Col span={ 12 }>
									<Textarea
										label={ t("views.clients.show.service_planning.additional_notes") }
										value={ additionalNotes }
										onChange={ event => setAdditionalNotes(event.currentTarget.value) }
										minRows={ 2 }
									/>
								</Grid.Col>
							</Grid>
							<Group justify="flex-end">
								<Button type="button" variant="default" onClick={ () => setEditing(false) }>
									{ t("views.common.cancel") }
								</Button>
								<Button type="submit" loading={ submitting }>
									{ t("views.common.save") }
								</Button>
							</Group>
						</Stack>
					</form>
				)
				: (
					<Stack gap="sm">
						{ !guide
							? (
								<Text size="sm" c="dimmed">{ t("views.clients.show.service_planning.sop_empty") }</Text>
							)
							: (
								<>
									{ guide.reviewed_on && (
										<Text size="xs" c="dimmed">
											{ t("views.clients.show.service_planning.reviewed_on") }: <DateTimeFormatter>{ guide.reviewed_on }</DateTimeFormatter>
										</Text>
									) }
									<Grid>
										<Grid.Col span={ { xs: 12, sm: 6 } }>
											<Text size="xs" fw={ 600 } c="dimmed">{ t("views.clients.show.service_planning.routines") }</Text>
											<Text size="sm">{ guide.routines || "-" }</Text>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 6 } }>
											<Text size="xs" fw={ 600 } c="dimmed">{ t("views.clients.show.service_planning.transfers") }</Text>
											<Text size="sm">{ guide.transfers || "-" }</Text>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 6 } }>
											<Text size="xs" fw={ 600 } c="dimmed">{ t("views.clients.show.service_planning.devices") }</Text>
											<Text size="sm">{ guide.devices || "-" }</Text>
										</Grid.Col>
										<Grid.Col span={ { xs: 12, sm: 6 } }>
											<Text size="xs" fw={ 600 } c="dimmed">{ t("views.clients.show.service_planning.emergency_packs") }</Text>
											<Text size="sm">{ guide.emergency_packs || "-" }</Text>
										</Grid.Col>
										{ guide.additional_notes && (
											<Grid.Col span={ 12 }>
												<Text size="xs" fw={ 600 } c="dimmed">{ t("views.clients.show.service_planning.additional_notes") }</Text>
												<Text size="sm">{ guide.additional_notes }</Text>
											</Grid.Col>
										) }
									</Grid>
								</>
							) }
					</Stack>
				) }
		</FormBand>
	)
}
