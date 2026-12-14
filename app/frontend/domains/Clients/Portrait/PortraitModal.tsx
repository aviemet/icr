import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Avatar, Group, Image, Stack, Text } from "@/components"
import { DeleteButton } from "@/components/Button"
import { DropzoneField } from "@/features"
import { initials, Routes } from "@/lib"
import { useRecordCanUpdate } from "@/lib/hooks"

import * as classes from "./Portrait.css"

interface PortraitModalProps {
	client: Schema.ClientsShow
}

export function PortraitModal({ client }: PortraitModalProps) {
	const { t } = useTranslation()
	const canUpdate = useRecordCanUpdate()
	const title = client.person?.name || t("views.clients.show.title")
	const previewUrl = client.portrait_medium_url || client.portrait_url
	const hasPortrait = Boolean(previewUrl)

	const uploadPortrait = (fileList: FileList | null) => {
		const file = fileList?.[0]
		if(!file) return

		router.post(Routes.clientPortrait(client.slug), {
			portrait: file,
		}, {
			forceFormData: true,
		})
	}

	return (
		<Stack gap="md">
			{ hasPortrait
				? (
					<Image
						src={ previewUrl }
						alt={ title }
						radius="md"
						className={ classes.preview }
					/>
				)
				: (
					<Stack gap="sm" align="center">
						<Avatar radius="md" size={ 160 } color="brand">
							{ initials(title) ?? "?" }
						</Avatar>
						<Text size="sm" c="dimmed">
							{ t("views.clients.show.profile.portrait_empty") }
						</Text>
					</Stack>
				) }
			{ canUpdate && (
				<Stack gap="sm">
					<DropzoneField
						label={ hasPortrait
							? t("views.clients.show.profile.portrait_replace")
							: t("views.clients.show.profile.portrait_upload") }
						hint={ t("views.clients.show.profile.portrait_hint") }
						accept="image/png,image/jpeg"
						onSelect={ uploadPortrait }
					/>
					{ hasPortrait && (
						<Group justify="flex-end">
							<DeleteButton
								href={ Routes.clientPortrait(client.slug) }
								label={ t("views.clients.show.profile.portrait_remove") }
							/>
						</Group>
					) }
				</Stack>
			) }
		</Stack>
	)
}
