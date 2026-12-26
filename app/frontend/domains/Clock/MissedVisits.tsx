import { Stack, Text, Title } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { MissedVisitRecord } from "./clockApi"
import { MissedVisitCard } from "./MissedVisitCard"

interface MissedVisitsProps {
	visits: MissedVisitRecord[]
	revisionReasons: string[]
	enteredBy: "employee" | "reviewer"
}

export function MissedVisits({ visits, revisionReasons, enteredBy }: MissedVisitsProps) {
	const { t } = useTranslation()
	if(visits.length === 0) return null

	const copy = enteredBy === "reviewer" ? "review" : "employee"

	return (
		<Stack gap="sm">
			<div>
				<Title order={ 4 }>{ t(`views.evv.missed.${copy}_title`) }</Title>
				<Text size="sm" c="dimmed">{ t(`views.evv.missed.${copy}_description`) }</Text>
			</div>
			{ visits.map(visit => (
				<MissedVisitCard key={ visit.id } visit={ visit } revisionReasons={ revisionReasons } enteredBy={ enteredBy } />
			)) }
		</Stack>
	)
}
