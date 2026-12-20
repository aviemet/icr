import { type MedPassPayload } from "@/domains/Mar/MedPass/medPass"
import { MedPassBoard } from "@/domains/Mar/MedPass/MedPassBoard"

interface MedPassPageProps {
	med_pass: MedPassPayload
}

const MedPassPage = ({ med_pass }: MedPassPageProps) => {
	return <MedPassBoard payload={ med_pass } />
}

export default MedPassPage
