import { useTranslation } from "react-i18next"

import { Alert, Text } from "@/components"
import { formatter } from "@/lib"
import { type TwoFactorEnforcement } from "@/types"

interface TwoFactorEnforcementBannerProps {
	enforcement: TwoFactorEnforcement
}

export function TwoFactorEnforcementBanner({ enforcement }: TwoFactorEnforcementBannerProps) {
	const { t } = useTranslation()

	return (
		<Alert color="red" variant="filled" radius="md" p="lg" title={ t("views.authentication.enforcement.title") }>
			<Text size="md" fw={ 500 }>
				{ enforcement.deadline
					? t("views.authentication.enforcement.body", {
						deadline: formatter.datetime.dateTimeLong(enforcement.deadline),
					})
					: t("views.authentication.enforcement.body_pending") }
			</Text>
		</Alert>
	)
}
