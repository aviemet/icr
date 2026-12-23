import { useTranslation } from "react-i18next"

import { Button, Link } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { FormBand } from "@/features"
import { Routes } from "@/lib"

import { IspTemplatesTable } from "./IspTemplatesTable"

interface IspTemplatesProps {
	ispTemplates: Schema.IspTemplatesIndex[]
}

export function IspTemplates({ ispTemplates }: IspTemplatesProps) {
	const { t } = useTranslation()

	return (
		<FormBand
			title={ t("views.settings.isp_templates.existing_title") }
			description={ t("views.settings.isp_templates.existing_description") }
			actions={ (
				<Button
					component={ Link }
					href={ Routes.newSettingsIspTemplate() }
					size="xs"
					variant="light"
					leftSection={ <PlusIcon size={ 14 } /> }
				>
					{ t("views.settings.isp_templates.add") }
				</Button>
			) }
		>
			<IspTemplatesTable ispTemplates={ ispTemplates } />
		</FormBand>
	)
}
