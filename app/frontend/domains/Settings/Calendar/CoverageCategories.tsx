import { router } from "@inertiajs/react"
import { useTranslation } from "react-i18next"

import { Grid } from "@/components"
import { Switch } from "@/components/Inputs"
import { FormBand } from "@/features"
import { Routes } from "@/lib"

interface CoverageCategoriesProps {
	categories: Schema.Category[]
}

export function CoverageCategories({ categories }: CoverageCategoriesProps) {
	const { t } = useTranslation()

	const handleToggle = (slug: string, countsTowardCoverage: boolean) => {
		router.patch(
			Routes.settingsCalendarCoverageCategory(slug),
			{ category: { counts_toward_coverage: countsTowardCoverage } },
			{ preserveScroll: true },
		)
	}

	return (
		<FormBand
			title={ t("views.settings.calendar.coverage_categories_title") }
			description={ t("views.settings.calendar.coverage_categories_description") }
		>
			<Grid>
				{ categories.map((category) => {
					const slug = category.slug ?? ""
					return (
						<Grid.Col key={ slug } span={ { xs: 12, sm: 6, md: 4 } }>
							<Switch
								label={ category.name }
								checked={ category.counts_toward_coverage }
								onChange={ (event) => handleToggle(slug, event.currentTarget.checked) }
							/>
						</Grid.Col>
					)
				}) }
			</Grid>
		</FormBand>
	)
}
