import { type Errors } from "@inertiajs/core"
import { router } from "@inertiajs/react"
import { type FormEvent, useCallback, useState } from "react"
import { useTranslation } from "react-i18next"

import { Button, Grid, Text } from "@/components"
import { SegmentedControl } from "@/components/Inputs"
import { FormBand } from "@/features"
import { Routes } from "@/lib"
import { usePageProps } from "@/lib/hooks"

import { ReportFilterField } from "./ReportFilterField"
import {
	initialReportFilterValues,
	isReportOutputFormat,
	REPORT_OUTPUT_FORMATS,
	type ReportFilterValue,
	type ReportOutputFormat,
} from "./reportFilters"

interface ReportFilterFormProps {
	report: Schema.ReportDefinitionsShow
}

const FIELD_SPAN = { xs: 12, sm: 6, md: 4 }

export function ReportFilterForm({ report }: ReportFilterFormProps) {
	const { t } = useTranslation()
	const errors: Errors = usePageProps().errors
	const [values, setValues] = useState(() => initialReportFilterValues(report.filter_schema))
	const [format, setFormat] = useState<ReportOutputFormat>(isReportOutputFormat(report.format) ? report.format : "xlsx")
	const [isSubmitting, setIsSubmitting] = useState(false)
	const filterEntries = Object.entries(report.filter_schema)

	const handleFilterChange = useCallback((name: string, value: ReportFilterValue) => {
		setValues(current => ({ ...current, [name]: value }))
	}, [])

	const handleFormatChange = (value: string) => {
		if(isReportOutputFormat(value)) setFormat(value)
	}

	const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()

		router.post(
			Routes.reportRequests(),
			{
				report_definition_id: report.id,
				report_request: report.tabular ? { ...values, format } : values,
			},
			{
				preserveScroll: true,
				onStart: () => setIsSubmitting(true),
				onFinish: () => setIsSubmitting(false),
			},
		)
	}

	return (
		<form onSubmit={ handleSubmit }>
			<FormBand
				title={ t("views.reports.show.filters") }
				description={ t("views.reports.show.filters_description") }
				actions={ (
					<Button type="submit" loading={ isSubmitting }>
						{ t("views.reports.show.run") }
					</Button>
				) }
			>
				<Grid>
					{ filterEntries.map(([name, config]) => (
						<Grid.Col key={ name } span={ FIELD_SPAN }>
							<ReportFilterField
								name={ name }
								config={ config }
								value={ values[name] ?? null }
								error={ errors[name] }
								onChange={ handleFilterChange }
							/>
						</Grid.Col>
					)) }
					{ report.tabular && (
						<Grid.Col span={ FIELD_SPAN }>
							<SegmentedControl
								name="report_request.format"
								label={ t("views.reports.show.format") }
								value={ format }
								onChange={ handleFormatChange }
								options={ REPORT_OUTPUT_FORMATS.map(option => ({ value: option, label: option.toUpperCase() })) }
							/>
						</Grid.Col>
					) }
				</Grid>
				{ filterEntries.length === 0 && !report.tabular && (
					<Text size="sm" c="dimmed">{ t("views.reports.show.no_filters") }</Text>
				) }
			</FormBand>
		</form>
	)
}
