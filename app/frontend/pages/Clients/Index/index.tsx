import { useTranslation } from "react-i18next"

import { NewIcon } from "@/components/Icons"
import { ClientTable } from "@/domains/Clients/Table"
import { CaseloadToggle } from "@/domains/Clients/Table/CaseloadToggle"
import { caseloadSearchCluster } from "@/domains/Clients/Table/CaseloadToggle.css"
import { IndexPageTemplate } from "@/features"
import { Routes } from "@/lib"
import { usePermissions } from "@/lib/hooks"

interface ClientIndexProps {
	clients: Schema.ClientsIndex[]
	can_updates: Record<string, boolean>
	pagination: Schema.Pagination
	can_filter_caseload?: boolean
	caseload_only?: boolean
	assigned_to_me?: Record<string, boolean>
}

const ClientsIndex = ({
	clients,
	can_updates,
	pagination,
	can_filter_caseload = false,
	caseload_only = false,
	assigned_to_me = {},
}: ClientIndexProps) => {
	const { t } = useTranslation()
	const { can } = usePermissions()
	const canCreate = can("clients", "create")

	return (
		<IndexPageTemplate
			title={ t("views.clients.index.title") }
			model="clients"
			pagination={ pagination }
			deleteRoute={ Routes.clients() }
			dense
			searchLeading={ can_filter_caseload ? <CaseloadToggle checked={ caseload_only } /> : undefined }
			searchClusterClassName={ can_filter_caseload ? caseloadSearchCluster : undefined }
			actions={ canCreate
				? [
					{ label: t("views.clients.index.new"), href: Routes.newClient(), icon: <NewIcon /> },
				]
				: [] }
		>
			<ClientTable
				records={ clients }
				canUpdates={ can_updates }
				canFilterCaseload={ can_filter_caseload }
				assignedToMe={ assigned_to_me }
				model="clients"
				serverFiltered
			/>
		</IndexPageTemplate>
	)
}

export default ClientsIndex
