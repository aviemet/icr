import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Switch } from "@/components/Inputs"
import { usePageProps } from "@/lib/hooks"
import { useUpdateUserPreferences } from "@/queries"

interface CaseloadToggleProps {
	checked: boolean
}

const reloadProps = [
	"auth",
	"clients",
	"pagination",
	"can_updates",
	"can_filter_caseload",
	"caseload_only",
	"assigned_to_me",
]

export function CaseloadToggle({ checked }: CaseloadToggleProps) {
	const { t } = useTranslation()
	const { auth: { user } } = usePageProps()
	const mutate = useUpdateUserPreferences({ params: { userId: String(user.slug) } })
	const label = t("views.clients.index.my_caseload")

	return (
		<Switch
			checked={ checked }
			label={ label }
			aria-label={ label }
			disabled={ mutate.isPending }
			style={ { paddingBlock: 0 } }
			onChange={ (event) => {
				mutate.mutate({ clients_caseload_only: event.currentTarget.checked }, {
					onSuccess: () => {
						router.reload({ only: reloadProps })
					},
				})
			} }
		/>
	)
}
