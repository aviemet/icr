import { type OversightPageProps } from "@/domains/Mar/Oversight/oversight"
import { OversightBoard } from "@/domains/Mar/Oversight/OversightBoard"
import { withLayout } from "@/lib"

const MarOversightPage = (props: OversightPageProps) => {
	return <OversightBoard { ...props } />
}

export default withLayout(MarOversightPage, "operations")
