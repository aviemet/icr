import { ComplianceHistory } from "@/domains/Households/Compliance/ComplianceHistory"

interface HouseholdComplianceProps {
	household: Schema.HouseholdsShow
}

export default function HouseholdCompliance({ household }: HouseholdComplianceProps) {
	return <ComplianceHistory household={ household } />
}
