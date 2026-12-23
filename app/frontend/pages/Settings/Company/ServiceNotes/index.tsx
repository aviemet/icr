import { Box } from "@/components"
import { ServiceNotesForm } from "@/domains/Settings/Company/ServiceNotesForm"
import { withLayout } from "@/lib"

export interface CompanyServiceNotesProps {
	settings: Schema.Setting
}

const CompanyServiceNotes = ({ settings }: CompanyServiceNotesProps) => {
	return (
		<Box>
			<ServiceNotesForm settings={ settings } />
		</Box>
	)
}

export default withLayout(CompanyServiceNotes, "settings")
