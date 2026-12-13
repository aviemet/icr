import { Box } from "@/components"
import { IncidentReportsForm } from "@/domains/Settings/Company/IncidentReportsForm"
import { withLayout } from "@/lib"

export interface CompanyIncidentReportsProps {
	company: Schema.CompaniesShow
	settings: Schema.Setting
}

const CompanyIncidentReports = ({
	company,
	settings,
}: CompanyIncidentReportsProps) => {
	return (
		<Box>
			<IncidentReportsForm
				company={ company }
				settings={ settings }
			/>
		</Box>
	)
}

export default withLayout(CompanyIncidentReports, "settings")
