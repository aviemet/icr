import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Button, Group } from "@/components"
import { Routes } from "@/lib"

type GrantAdministratorProps = {
	personSlug: string
}

export function GrantAdministrator({ personSlug }: GrantAdministratorProps) {
	const { t } = useTranslation()

	return (
		<Group justify="flex-end">
			<Button onClick={ () => router.post(Routes.administratorSettingsPerson(personSlug)) }>
				{ t("views.settings.people.grant_administrator") }
			</Button>
		</Group>
	)
}
