import { Modal } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { FormBand } from "@/features"

import { IspTemplateForm } from "./IspTemplateForm"
import { IspTemplatesTable } from "./IspTemplatesTable"

interface IspTemplatesProps {
	ispTemplates: Schema.IspTemplatesIndex[]
}

export function IspTemplates({ ispTemplates }: IspTemplatesProps) {
	const { t } = useTranslation()
	const [createOpen, setCreateOpen] = useState(false)

	return (
		<>
			<FormBand
				title={ t("views.settings.isp_templates.existing_title") }
				description={ t("views.settings.isp_templates.existing_description") }
				actions={ (
					<Button
						size="xs"
						variant="light"
						leftSection={ <PlusIcon size={ 14 } /> }
						onClick={ () => setCreateOpen(true) }
					>
						{ t("views.settings.isp_templates.add") }
					</Button>
				) }
			>
				<IspTemplatesTable ispTemplates={ ispTemplates } />
			</FormBand>

			<Modal
				opened={ createOpen }
				onClose={ () => setCreateOpen(false) }
				title={ t("views.settings.isp_templates.form_title_create") }
				size="lg"
			>
				<IspTemplateForm onClose={ () => setCreateOpen(false) } />
			</Modal>
		</>
	)
}
