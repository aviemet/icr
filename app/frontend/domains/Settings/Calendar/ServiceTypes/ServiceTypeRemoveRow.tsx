import { router } from "@inertiajs/react"
import { useModals } from "@mantine/modals"
import { useTranslation } from "react-i18next"

import { Button, Text } from "@/components"
import { Routes } from "@/lib"

import { removalMessageKey } from "./serviceTypeRemoval"
import { ServiceTypeSettingRow } from "./ServiceTypeSettingRow"

interface ServiceTypeRemoveRowProps {
	serviceType: Schema.ServiceTypesIndex
	onDone: () => void
}

export function ServiceTypeRemoveRow({ serviceType, onDone }: ServiceTypeRemoveRowProps) {
	const { t } = useTranslation()
	const modals = useModals()
	const slug = serviceType.slug

	if(!slug) return null

	if(!serviceType.active) {
		return (
			<ServiceTypeSettingRow
				label={ t("views.settings.calendar.service_types_restore_label") }
				description={ t("views.settings.calendar.service_types_restore_description") }
			>
				<Button
					variant="light"
					onClick={ () => {
						router.patch(Routes.settingsServiceType(slug), { service_type: { active: true } }, { preserveScroll: true })
						onDone()
					} }
				>
					{ t("views.settings.calendar.service_types_restore_button") }
				</Button>
			</ServiceTypeSettingRow>
		)
	}

	const confirmRemove = () => {
		modals.openConfirmModal({
			title: t("views.settings.calendar.service_types_remove_confirm_title"),
			children: (
				<Text size="sm">
					{ t(removalMessageKey(serviceType), { name: serviceType.name }) }
				</Text>
			),
			labels: {
				confirm: t("views.settings.calendar.service_types_remove_button"),
				cancel: t("views.settings.calendar.service_types_cancel"),
			},
			confirmProps: { color: "red" },
			onConfirm: () => {
				router.delete(Routes.settingsServiceType(slug), { preserveScroll: true })
				onDone()
			},
		})
	}

	return (
		<ServiceTypeSettingRow
			label={ t("views.settings.calendar.service_types_remove_label") }
			description={ t("views.settings.calendar.service_types_remove_description") }
		>
			<Button color="red" variant="light" onClick={ confirmRemove }>
				{ t("views.settings.calendar.service_types_remove_button") }
			</Button>
		</ServiceTypeSettingRow>
	)
}
