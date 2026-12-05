import { Link, router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Group } from "@/components"
import { CollectionPanel, RecordRow } from "@/features"
import { Routes } from "@/lib"

import { ApplyTemplateModal } from "./ApplyTemplateModal"

type TemplatesPanelProps = {
	client: Schema.ClientsShow
}

export function TemplatesPanel({ client }: TemplatesPanelProps) {
	const { t } = useTranslation()
	const templates = client.shift_templates ?? []

	return (
		<CollectionPanel
			title={ t("views.shift_templates.index.title") }
			count={ templates.length }
			emptyLabel={ t("views.shift_templates.index.empty") }
			actions={
				<Button component={ Link } href={ Routes.newClientShiftTemplate(client.slug) }>
					{ t("views.shift_templates.index.new") }
				</Button>
			}
		>
			{ templates.map(template => (
				<RecordRow
					key={ template.id }
					title={ template.name }
					meta={ t("views.shift_templates.index.entries", { count: template.entries_count }) }
					actions={
						<Group gap="xs" wrap="nowrap">
							<Button
								component={ Link }
								href={ Routes.editClientShiftTemplate(client.slug, template.id) }
								variant="light"
								size="compact-sm"
							>
								{ t("views.shift_templates.index.edit") }
							</Button>
							<ApplyTemplateModal
								clientSlug={ client.slug }
								templateId={ template.id }
								trigger={
									<Button variant="light" size="compact-sm">
										{ t("views.shift_templates.index.apply") }
									</Button>
								}
							/>
							<Button
								variant="subtle"
								color="red"
								size="compact-sm"
								onClick={ () => {
									router.delete(Routes.clientShiftTemplate(client.slug, template.id))
								} }
							>
								{ t("views.shift_templates.index.delete") }
							</Button>
						</Group>
					}
				/>
			)) }
		</CollectionPanel>
	)
}
