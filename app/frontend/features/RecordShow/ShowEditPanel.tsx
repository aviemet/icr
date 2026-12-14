import { useTranslation } from "react-i18next"

import { Button } from "@/components"
import { EditButton } from "@/components/Button"

import { FormBand } from "./FormBand"

export interface ShowEditPanelProps {
	title: string
	canUpdate: boolean
	editing: boolean
	onEdit: () => void
	onCancel: () => void
	view: React.ReactNode
	edit: React.ReactNode
}

export function ShowEditPanel({
	title,
	canUpdate,
	editing,
	onEdit,
	onCancel,
	view,
	edit,
}: ShowEditPanelProps) {
	const { t } = useTranslation()
	const showEdit = editing && canUpdate
	const actions = canUpdate
		? (
			showEdit
				? (
					<Button size="xs" variant="default" onClick={ onCancel }>
						{ t("views.common.actions.cancel") }
					</Button>
				)
				: <EditButton label={ title } onClick={ onEdit } />
		)
		: undefined

	return (
		<FormBand title={ title } actions={ actions }>
			{ showEdit ? edit : view }
		</FormBand>
	)
}
