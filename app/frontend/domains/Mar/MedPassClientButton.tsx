import { useTranslation } from "react-i18next"

import { Link } from "@/components"
import { MedicationIcon } from "@/components/Icons"
import { Routes } from "@/lib"

interface MedPassClientButtonProps {
	clientSlug: string
	size?: "compact-xs" | "xs" | "sm"
}

export function MedPassClientButton({ clientSlug, size = "compact-xs" }: MedPassClientButtonProps) {
	const { t } = useTranslation()

	return (
		<Link
			href={ Routes.medPass({ client: clientSlug }) }
			as="button"
			buttonProps={ {
				variant: "light",
				size,
				color: "grape",
				leftSection: <MedicationIcon size={ 14 } />,
			} }
		>
			{ t("views.medications.med_pass.open_for_client") }
		</Link>
	)
}
