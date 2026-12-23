import { useTranslation } from "react-i18next"

import { type Breadcrumb } from "@/components/Breadcrumbs"
import { Routes } from "@/lib"

export function useOperationsCrumb(): Breadcrumb {
	const { t } = useTranslation()

	return { title: t("views.common.sidebar.operations"), href: Routes.operations() }
}
