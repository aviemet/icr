import { useTranslation } from "react-i18next"

import { FormBandStack } from "@/features"
import { Routes } from "@/lib"

import { BANNER_LOGO_DIMENSIONS, SQUARE_LOGO_DIMENSIONS } from "./logoDimensions"
import { LogoUploadField } from "./LogoUploadField"

interface CompanyLogosProps {
	company: Schema.CompaniesShow
}

export function CompanyLogos({ company }: CompanyLogosProps) {
	const { t } = useTranslation()

	return (
		<FormBandStack>
			<LogoUploadField
				title={ t("views.settings.company.logos.square_title") }
				description={ t("views.settings.company.logos.square_description") }
				label={ t("views.settings.company.logos.square_upload") }
				hint={ t("views.settings.company.logos.upload_hint") }
				width={ SQUARE_LOGO_DIMENSIONS.width }
				height={ SQUARE_LOGO_DIMENSIONS.height }
				url={ company.square_logo_url }
				uploadPath={ Routes.settingsCompanySquareLogo() }
				paramName="square_logo"
				removeLabel={ t("views.settings.company.logos.square_remove") }
				preview="square"
			/>
			<LogoUploadField
				title={ t("views.settings.company.logos.banner_title") }
				description={ t("views.settings.company.logos.banner_description") }
				label={ t("views.settings.company.logos.banner_upload") }
				hint={ t("views.settings.company.logos.upload_hint") }
				width={ BANNER_LOGO_DIMENSIONS.width }
				height={ BANNER_LOGO_DIMENSIONS.height }
				url={ company.banner_logo_url }
				uploadPath={ Routes.settingsCompanyBannerLogo() }
				paramName="banner_logo"
				removeLabel={ t("views.settings.company.logos.banner_remove") }
				preview="banner"
			/>
		</FormBandStack>
	)
}
