import { router } from "@inertiajs/react"
import { useId } from "react"
import { useTranslation } from "react-i18next"

import { Avatar } from "@/components"
import { DeleteButton } from "@/components/Button"
import { initials, Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import * as classes from "./Portrait.css"

interface ClientPortraitProps {
	client: Schema.ClientsShow
}

export function ClientPortrait({ client }: ClientPortraitProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const inputId = useId()
	const title = client.person?.name || t("views.clients.show.title")
	const hasPortrait = Boolean(client.portrait_url)
	const uploadLabel = t("views.clients.show.profile.portrait_upload")

	const uploadPortrait = (fileList: FileList | null) => {
		const file = fileList?.[0]
		if(!file) return

		router.post(Routes.clientPortrait(client.slug), {
			portrait: file,
		}, {
			forceFormData: true,
		})
	}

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

	if(!canUpdate) {
		return <div className={ classes.root }>{ avatar }</div>
	}

	return (
		<div className={ classes.root }>
			{ hasPortrait && (
				<div className={ classes.remove }>
					<DeleteButton
						href={ Routes.clientPortrait(client.slug) }
						label={ t("views.clients.show.profile.portrait_remove") }
					/>
				</div>
			) }
			<label htmlFor={ inputId } className={ classes.trigger } aria-label={ uploadLabel }>
				{ avatar }
				<span className={ classes.overlay }>
					{ t("views.clients.show.profile.portrait_upload") }
				</span>
				<input
					id={ inputId }
					type="file"
					accept="image/png,image/jpeg"
					className={ classes.input }
					onChange={ event => {
						uploadPortrait(event.target.files)
						event.target.value = ""
					} }
				/>
			</label>
		</div>
	)
}
