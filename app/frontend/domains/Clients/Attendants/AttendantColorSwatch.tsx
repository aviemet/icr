import { router } from "@inertiajs/react"
import { ColorSwatch } from "@mantine/core"
import { useState } from "react"
import { useTranslation } from "react-i18next"

import { Button } from "@/components"
import { FullColorInput } from "@/components/Inputs"
import { Routes, vars } from "@/lib"

interface AttendantColorSwatchProps {
	clientSlug: string
	assignmentId: string
	name: string
	color: string | undefined
	editable: boolean
}

export function AttendantColorSwatch({ clientSlug, assignmentId, name, color, editable }: AttendantColorSwatchProps) {
	const { t } = useTranslation()
	const [draft, setDraft] = useState(color ?? "")
	const [saving, setSaving] = useState(false)
	const label = t("views.clients.show.care.color_for", { name })

	if(!editable) {
		return (
			<ColorSwatch
				color={ color ?? vars.colors.primaryColors.filled }
				size={ 24 }
				radius="sm"
				aria-label={ label }
			/>
		)
	}

	return (
		<FullColorInput
			wrapper={ false }
			size={ 24 }
			swatchLabel={ label }
			dropdownPosition="left"
			restrictLightness={ false }
			value={ draft }
			onChange={ setDraft }
			onOpenChange={ opened => {
				if(!opened) setDraft(color ?? "")
			} }
			footer={ ({ close }) => (
				<Button
					loading={ saving }
					disabled={ draft === "" || draft === color }
					onClick={ () => {
						router.patch(
							Routes.clientAttendant(clientSlug, assignmentId),
							{ clients_attendant: { color: draft } },
							{
								preserveScroll: true,
								onStart: () => setSaving(true),
								onFinish: () => setSaving(false),
								onSuccess: close,
							},
						)
					} }
				>
					{ t("views.clients.show.care.save_color") }
				</Button>
			) }
		/>
	)
}
