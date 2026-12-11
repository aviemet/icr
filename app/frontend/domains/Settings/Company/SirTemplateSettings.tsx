import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Group, Stack, Text } from "@/components"
import { FileInput } from "@/components/Inputs"
import { FormBand } from "@/features"
import { Routes } from "@/lib"

interface SirTemplateSettingsProps {
	company: Schema.CompaniesShow
}

export function SirTemplateSettings({ company }: SirTemplateSettingsProps) {
	const { t } = useTranslation()

	const uploadTemplate = (file: File | null) => {
		if(!file) return
		router.post(Routes.settingsCompanySirTemplate(), {
			sir_template: file,
		}, {
			forceFormData: true,
		})
	}

	return (
		<FormBand
			title={ t("views.settings.company.sir_template_title") }
			description={ t("views.settings.company.sir_template_description") }
		>
			<Stack gap="sm">
				<Text>
					{ t("views.settings.company.sir_template_revision") }: { company.sir_template_revision || t("views.settings.company.sir_template_none") }
				</Text>
				<FileInput
					name="sir_template"
					label={ t("views.settings.company.sir_template_upload") }
					accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
					onChange={ uploadTemplate }
				/>
				{ company.sir_template_override_attached && (
					<Group>
						<Button
							variant="light"
							onClick={ () => router.delete(Routes.settingsCompanySirTemplate()) }
						>
							{ t("views.settings.company.sir_template_remove") }
						</Button>
					</Group>
				) }
			</Stack>
		</FormBand>
	)
}
