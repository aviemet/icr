import { Link, router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Box, Button, Group, Stack } from "@/components"
import { type EventFormClient } from "@/domains/Clients/schedule/EventForm"
import { CollectionPanel, RecordRow } from "@/features"

import { type PatternMemberClient } from "./entryEventMapping"
import { TemplatePatternPreview } from "./TemplatePatternPreview"

type TemplatesPanelProps = {
	client?: PatternMemberClient
	memberClients?: EventFormClient[]
	templates: Schema.ShiftTemplatesIndex[]
	newHref: string
	editHref: (templateId: string) => string
	destroyHref: (templateId: string) => string
}

export function TemplatesPanel({
	client,
	memberClients,
	templates,
	newHref,
	editHref,
	destroyHref,
}: TemplatesPanelProps) {
	const { t } = useTranslation()

	return (
		<CollectionPanel
			title={ t("views.shift_templates.index.title") }
			count={ templates.length }
			emptyLabel={ t("views.shift_templates.index.empty") }
			actions={
				<Button component={ Link } href={ newHref }>
					{ t("views.shift_templates.index.new") }
				</Button>
			}
		>
			{ templates.map(template => (
				<Stack key={ template.id } gap="sm">
					<RecordRow
						title={ template.name }
						meta={ t("views.shift_templates.index.entries", { count: template.entries_count }) }
						actions={
							<Group gap="xs" wrap="nowrap">
								<Button
									component={ Link }
									href={ editHref(template.id) }
									variant="light"
									size="compact-sm"
								>
									{ t("views.shift_templates.index.edit") }
								</Button>
								<Button
									variant="subtle"
									color="red"
									size="compact-sm"
									onClick={ () => {
										router.delete(destroyHref(template.id))
									} }
								>
									{ t("views.shift_templates.index.delete") }
								</Button>
							</Group>
						}
					/>
					{ client && (
						<Box>
							<TemplatePatternPreview
								client={ client }
								memberClients={ memberClients }
								entries={ template.shift_template_entries }
							/>
						</Box>
					) }
				</Stack>
			)) }
		</CollectionPanel>
	)
}
