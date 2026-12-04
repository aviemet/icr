import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"

import { Box, Group, Stack, Text, Title } from "@/components"
import { SearchIcon } from "@/components/Icons"
import { TextInput } from "@/components/Inputs"
import * as board from "@/features/RecordShow/BoardPrimitives.css"

import { ReportCard } from "./ReportCard"
import * as classes from "./ReportCatalog.css"
import { groupReportsByCategory, REPORT_CATEGORY_ICONS, reportMatchesQuery } from "./reportCategories"

interface ReportCatalogProps {
	reports: Schema.ReportDefinitionsIndex[]
}

export function ReportCatalog({ reports }: ReportCatalogProps) {
	const { t } = useTranslation()
	const [query, setQuery] = useState("")
	const groups = useMemo(
		() => groupReportsByCategory(reports.filter(report => reportMatchesQuery(report, query))),
		[reports, query],
	)

	const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		setQuery(event.currentTarget.value)
	}

	return (
		<Stack gap="lg">
			<TextInput
				name="report_search"
				aria-label={ t("views.reports.index.search_label") }
				placeholder={ t("views.reports.index.search_placeholder") }
				leftSection={ <SearchIcon /> }
				value={ query }
				onChange={ handleQueryChange }
				className={ classes.search }
			/>
			{ groups.length === 0 && (
				<Text c="dimmed">
					{ reports.length === 0
						? t("views.reports.index.empty")
						: t("views.reports.index.no_matches", { query }) }
				</Text>
			) }
			{ groups.map(group => {
				const CategoryIcon = REPORT_CATEGORY_ICONS[group.category]

				return (
					<Box component="section" key={ group.category } className={ board.panel }>
						<Group gap="xs" align="center">
							<CategoryIcon />
							<Title order={ 4 }>{ t(`views.reports.categories.${group.category}`) }</Title>
							<span className={ board.chip }>{ group.reports.length }</span>
						</Group>
						<Box className={ board.tileRow }>
							{ group.reports.map(report => <ReportCard key={ report.id } report={ report } />) }
						</Box>
					</Box>
				)
			}) }
		</Stack>
	)
}
