import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Badge, Group, Text } from "@/components"
import { Select } from "@/components/Inputs"
import { Routes } from "@/lib"

import { type MedPassClientOption } from "./medPass"

interface ClientSwitcherProps {
	clients: MedPassClientOption[]
	selectedSlug: string | null
}

export function ClientSwitcher({ clients, selectedSlug }: ClientSwitcherProps) {
	const { t } = useTranslation()
	const onShift = clients.filter(client => client.on_shift)

	const choose = (slug: string | null) => {
		if(!slug || slug === selectedSlug) return
		router.get(Routes.medPass(), { client: slug }, { preserveScroll: false })
	}

	if(clients.length === 0) {
		return <Text size="sm" c="dimmed">{ t("views.medications.med_pass.no_clients") }</Text>
	}

	return (
		<Group gap="sm" align="flex-end" wrap="wrap">
			{ onShift.length > 0 && onShift.length <= 4
				? onShift.map(client => (
					<Badge
						key={ client.id }
						size="lg"
						variant={ client.slug === selectedSlug ? "filled" : "light" }
						style={ { cursor: "pointer" } }
						onClick={ () => choose(client.slug) }
					>
						{ client.name }
					</Badge>
				))
				: null }
			<Select
				aria-label={ t("views.medications.med_pass.choose_client") }
				placeholder={ t("views.medications.med_pass.choose_client") }
				value={ selectedSlug }
				onChange={ choose }
				searchable
				options={ [
					{
						group: t("views.medications.med_pass.on_shift"),
						items: onShift.map(client => ({ value: client.slug, label: client.name })),
					},
					{
						group: t("views.medications.med_pass.other_clients"),
						items: clients.filter(client => !client.on_shift).map(client => ({ value: client.slug, label: client.name })),
					},
				].filter(group => group.items.length > 0) }
				style={ { minWidth: 220 } }
			/>
		</Group>
	)
}
