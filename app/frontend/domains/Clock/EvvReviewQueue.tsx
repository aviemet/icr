import { Card, Stack, Text } from "@mantine/core"
import { useTranslation } from "react-i18next"

import { CheckIcon } from "@/components/Icons"
import { RecordFormPage } from "@/features"
import { Routes } from "@/lib"

import { ClockEntryRecord, MissedVisitRecord } from "./clockApi"
import { EvvReviewCard } from "./EvvReviewCard"
import { MissedVisits } from "./MissedVisits"

interface EvvReviewQueueProps {
	entries: ClockEntryRecord[]
	missedVisits: MissedVisitRecord[]
	revisionReasons: string[]
}

export function EvvReviewQueue({ entries, missedVisits, revisionReasons }: EvvReviewQueueProps) {
	const { t } = useTranslation()
	const title = t("views.evv.review.title")

	return (
		<RecordFormPage
			title={ title }
			breadcrumbs={ [{ title, href: Routes.evvReview() }] }
			description={ t("views.evv.review.description") }
			icon={ <CheckIcon size={ 16 } /> }
		>
			<Stack gap="md">
				<MissedVisits visits={ missedVisits } revisionReasons={ revisionReasons } enteredBy="reviewer" />
				{ entries.length === 0
					? missedVisits.length === 0 && (
						<Card withBorder padding="md">
							<Text size="sm" c="dimmed">{ t("views.evv.review.empty") }</Text>
						</Card>
					)
					: entries.map(entry => (
						<EvvReviewCard key={ entry.id } entry={ entry } revisionReasons={ revisionReasons } />
					)) }
			</Stack>
		</RecordFormPage>
	)
}
