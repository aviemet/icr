import { Modal } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Stack, Text } from "@/components"
import { PlusIcon } from "@/components/Icons"
import { FormBand } from "@/features"
import { usePermissions } from "@/lib/hooks"

import { IspCard } from "./IspCard"
import { IspForm } from "./IspForm"

interface ClientIspPanelProps {
	client: Schema.ClientsShow
	ispTemplateOptions: Schema.IspTemplatesOptions[]
}

export function ClientIspPanel({ client, ispTemplateOptions }: ClientIspPanelProps) {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const canUpdate = can("clients", "update")
	const [createOpen, setCreateOpen] = useState(false)
	const [editingIsp, setEditingIsp] = useState<Schema.ClientIspsPersisted | null>(null)

	return (
		<>
			<FormBand
				title={ t("views.clients.show.isp.title") }
				description={ t("views.clients.show.isp.description") }
				actions={ canUpdate
					? (
						<Button
							size="xs"
							variant="light"
							leftSection={ <PlusIcon size={ 14 } /> }
							onClick={ () => setCreateOpen(true) }
						>
							{ t("views.clients.show.isp.add") }
						</Button>
					)
					: undefined }
			>
				{ client.isps.length === 0
					? (
						<Text size="sm" c="dimmed">{ t("views.clients.show.isp.empty") }</Text>
					)
					: (
						<Stack gap="md">
							{ client.isps.map(isp => (
								<IspCard
									key={ isp.id }
									clientSlug={ client.slug }
									isp={ isp }
									canUpdate={ canUpdate }
									onEdit={ setEditingIsp }
								/>
							)) }
						</Stack>
					) }
			</FormBand>

			<Modal
				opened={ createOpen }
				onClose={ () => setCreateOpen(false) }
				title={ t("views.clients.show.isp.form_title_create") }
				size="xl"
			>
				<IspForm
					clientSlug={ client.slug }
					templateOptions={ ispTemplateOptions }
					onClose={ () => setCreateOpen(false) }
				/>
			</Modal>

			<Modal
				opened={ editingIsp !== null }
				onClose={ () => setEditingIsp(null) }
				title={ t("views.clients.show.isp.form_title_edit") }
				size="xl"
			>
				{ editingIsp && (
					<IspForm
						clientSlug={ client.slug }
						isp={ editingIsp }
						templateOptions={ ispTemplateOptions }
						onClose={ () => setEditingIsp(null) }
					/>
				) }
			</Modal>
		</>
	)
}
