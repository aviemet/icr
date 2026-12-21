import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { ActionIcon, Badge, Divider, Group, Paper, Stack, Text } from "@/components"
import { DateTimeFormatter } from "@/components/Formatters"
import { EditIcon, TrashIcon } from "@/components/Icons"
import { Routes } from "@/lib"

interface IspCardProps {
	clientSlug: string
	isp: Schema.ClientIspsPersisted
	canUpdate: boolean
	onEdit: (isp: Schema.ClientIspsPersisted) => void
}

const STATUS_COLORS: Record<string, string> = {
	draft: "gray",
	active: "green",
	archived: "dark",
}

const OBJECTIVE_STATUS_COLORS: Record<string, string> = {
	not_started: "gray",
	in_progress: "blue",
	achieved: "green",
	discontinued: "red",
}

export function IspCard({ clientSlug, isp, canUpdate, onEdit }: IspCardProps) {
	const { t } = useTranslation()

	const handleDelete = () => {
		router.delete(Routes.clientIsp(clientSlug, isp.id), { preserveScroll: true })
	}

	return (
		<Paper withBorder p="md" radius="sm">
			<Stack gap="sm">
				<Group justify="space-between" align="flex-start">
					<Stack gap={ 4 }>
						<Group gap="xs">
							<Text fw={ 600 }>{ isp.title }</Text>
							<Badge size="xs" color={ STATUS_COLORS[isp.status] ?? "gray" } variant="light">
								{ isp.status }
							</Badge>
							<Badge size="xs" variant="outline">
								{ isp.review_cadence.replace("_", " ") }
							</Badge>
						</Group>
						<Group gap="md">
							{ isp.starts_on && (
								<Text size="xs" c="dimmed">
									{ t("views.clients.show.isp.starts_on") }: <DateTimeFormatter>{ isp.starts_on }</DateTimeFormatter>
								</Text>
							) }
							{ isp.ends_on && (
								<Text size="xs" c="dimmed">
									{ t("views.clients.show.isp.ends_on") }: <DateTimeFormatter>{ isp.ends_on }</DateTimeFormatter>
								</Text>
							) }
							{ isp.next_review_on && (
								<Text size="xs" fw={ 500 }>
									{ t("views.clients.show.isp.next_review_on") }: <DateTimeFormatter>{ isp.next_review_on }</DateTimeFormatter>
								</Text>
							) }
						</Group>
					</Stack>
					{ canUpdate && (
						<Group gap="xs">
							<ActionIcon size="sm" variant="subtle" aria-label={ t("views.common.edit") } onClick={ () => onEdit(isp) }>
								<EditIcon size={ 14 } />
							</ActionIcon>
							<ActionIcon size="sm" variant="subtle" color="red" aria-label={ t("views.common.remove") } onClick={ handleDelete }>
								<TrashIcon size={ 14 } />
							</ActionIcon>
						</Group>
					) }
				</Group>

				{ isp.person_centered_summary && (
					<Text size="sm">{ isp.person_centered_summary }</Text>
				) }

				{ isp.strengths_and_preferences && (
					<Text size="sm" c="dimmed">
						<Text span fw={ 500 }>{ t("views.clients.show.isp.strengths_and_preferences") }: </Text>
						{ isp.strengths_and_preferences }
					</Text>
				) }

				<Divider label={ t("views.clients.show.isp.objectives_heading") } labelPosition="left" />
				{ isp.objectives.length === 0
					? (
						<Text size="sm" c="dimmed">{ t("views.clients.show.isp.no_objectives") }</Text>
					)
					: (
						<Stack gap="xs">
							{ isp.objectives.map(objective => (
								<Group key={ objective.id } justify="space-between" align="flex-start">
									<Stack gap={ 2 }>
										<Group gap="xs">
											<Text size="sm" fw={ 500 }>{ objective.title }</Text>
											{ objective.category && (
												<Badge size="xs" variant="dot">{ objective.category }</Badge>
											) }
										</Group>
										{ objective.description && <Text size="xs" c="dimmed">{ objective.description }</Text> }
										{ objective.progress_notes && <Text size="xs">{ objective.progress_notes }</Text> }
									</Stack>
									<Badge size="xs" color={ OBJECTIVE_STATUS_COLORS[objective.status] ?? "gray" } variant="light">
										{ objective.status.replace("_", " ") }
									</Badge>
								</Group>
							)) }
						</Stack>
					) }

				<Divider label={ t("views.clients.show.isp.reviews_heading") } labelPosition="left" />
				{ isp.reviews.length === 0
					? (
						<Text size="sm" c="dimmed">{ t("views.clients.show.isp.no_reviews") }</Text>
					)
					: (
						<Stack gap="xs">
							{ isp.reviews.map(review => (
								<Group key={ review.id } justify="space-between" align="flex-start">
									<Stack gap={ 2 }>
										<Group gap="xs">
											<Text size="sm" fw={ 500 }>
												<DateTimeFormatter>{ review.reviewed_on }</DateTimeFormatter>
											</Text>
											{ review.quarter_label && <Badge size="xs" variant="outline">{ review.quarter_label }</Badge> }
										</Group>
										{ review.summary && <Text size="xs">{ review.summary }</Text> }
										{ review.attendees && <Text size="xs" c="dimmed">{ review.attendees }</Text> }
									</Stack>
									<Badge size="xs" color={ review.status === "completed" ? "green" : "blue" } variant="light">
										{ review.status }
									</Badge>
								</Group>
							)) }
						</Stack>
					) }
			</Stack>
		</Paper>
	)
}
