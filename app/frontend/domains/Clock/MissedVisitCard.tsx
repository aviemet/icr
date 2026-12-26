import { Button, Card, Group, Stack, Text } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Routes } from "@/lib"

import { MissedVisitRecord } from "./clockApi"
import { formatClockDateTime } from "./clockTime"
import { MissedVisitForm } from "./MissedVisitForm"

interface MissedVisitCardProps {
	visit: MissedVisitRecord
	revisionReasons: string[]
	/** The employee sends times for review. A reviewer saves them as verified. */
	enteredBy: "employee" | "reviewer"
}

export function MissedVisitCard({ visit, revisionReasons, enteredBy }: MissedVisitCardProps) {
	const { t } = useTranslation()
	const [isEditing, setIsEditing] = useState(false)
	const isReviewer = enteredBy === "reviewer"
	const clientNames = visit.client_names.join(", ")

	return (
		<Card withBorder padding="md">
			<Stack gap="sm">
				<Group justify="space-between" align="flex-start">
					<div>
						<Text fw={ 600 }>{ isReviewer ? visit.employee_name : clientNames }</Text>
						{ isReviewer && <Text size="sm" c="dimmed">{ clientNames }</Text> }
						<Text size="sm">
							{ t("views.evv.missed.scheduled", {
								times: `${formatClockDateTime(visit.starts_at)} - ${formatClockDateTime(visit.ends_at)}`,
							}) }
						</Text>
						{ visit.service_type_name && (
							<Text size="xs" c="dimmed">{ t("views.evv.missed.service", { name: visit.service_type_name }) }</Text>
						) }
					</div>
					{ !isEditing && (
						<Button variant="default" onClick={ () => setIsEditing(true) }>{ t("views.evv.missed.add_times") }</Button>
					) }
				</Group>
				{ isEditing && (
					<MissedVisitForm
						visit={ visit }
						revisionReasons={ revisionReasons }
						submitHref={ isReviewer ? Routes.evvShiftEntry(visit.id) : Routes.missedVisitShift(visit.id) }
						submitLabel={ t(isReviewer ? "views.evv.missed.save" : "views.evv.missed.submit") }
						withNote={ !isReviewer }
						onCancel={ () => setIsEditing(false) }
					/>
				) }
			</Stack>
		</Card>
	)
}
