import { TemplatesPanel } from "@/domains/Clients/ShiftTemplates/TemplatesPanel"

type TemplatesProps = {
	client: Schema.ClientsShow
}

export default function Templates({ client }: TemplatesProps) {
	return <TemplatesPanel client={ client } />
}
