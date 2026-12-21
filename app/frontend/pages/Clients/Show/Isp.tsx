import { ClientIspPanel } from "@/domains/Clients/Isp"

interface IspTabProps {
	client: Schema.ClientsShow
	isp_template_options: Schema.IspTemplatesOptions[]
}

export default function Isp({ client, isp_template_options }: IspTabProps) {
	return <ClientIspPanel client={ client } ispTemplateOptions={ isp_template_options } />
}
