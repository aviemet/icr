import { useTranslation } from "react-i18next"

import { Box, Link } from "@/components"
import { InviteForm } from "@/domains/Settings/People/InviteForm"
import { FormBand, FormBandStack } from "@/features"
import { Routes, withLayout } from "@/lib"

import { SettingsPageHeader } from "../../SettingsPageHeader"

const InvitePerson = () => {
	const { t } = useTranslation()

	return (
		<Box>
			<SettingsPageHeader
				title={ t("views.settings.people.invite") }
				description={ t("views.settings.people.invite_description") }
				actions={ (
					<Link
						href={ Routes.settingsPeople() }
						as="button"
						buttonProps={ { variant: "light", size: "sm" } }
					>
						{ t("views.settings.people.back") }
					</Link>
				) }
			/>
			<FormBandStack>
				<FormBand
					title={ t("views.settings.people.invite_details_title") }
					description={ t("views.settings.people.invite_details_description") }
				>
					<InviteForm />
				</FormBand>
			</FormBandStack>
		</Box>
	)
}

export default withLayout(InvitePerson, "settings")
