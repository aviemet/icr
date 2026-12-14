import { useTranslation } from "react-i18next"

import { Avatar, Modal } from "@/components"
import { initials } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import * as classes from "./Portrait.css"
import { PortraitModal } from "./PortraitModal"

interface ClientPortraitProps {
	client: Schema.ClientsShow
}

export function ClientPortrait({ client }: ClientPortraitProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const title = client.person?.name || t("views.clients.show.title")
	const hasPortrait = Boolean(client.portrait_url)
	const canOpen = canUpdate || hasPortrait
	const triggerLabel = hasPortrait
		? t("views.clients.show.profile.portrait_view")
		: t("views.clients.show.profile.portrait_upload")

	const avatar = (
		<Avatar
			src={ client.portrait_medium_url || client.portrait_url || undefined }
			radius="md"
			size={ 56 }
			color="brand"
			aria-hidden
		>
			{ initials(title) ?? "?" }
		</Avatar>
	)

	if(!canOpen) {
		return <div className={ classes.root }>{ avatar }</div>
	}

	return (
		<div className={ classes.root }>
			<Modal
				trigger={ (
					<button type="button" className={ classes.trigger } aria-label={ triggerLabel }>
						{ avatar }
						<span className={ classes.overlay }>
							{ triggerLabel }
						</span>
					</button>
				) }
				title={ t("views.clients.show.profile.portrait") }
			>
				<PortraitModal client={ client } />
			</Modal>
		</div>
	)
}
