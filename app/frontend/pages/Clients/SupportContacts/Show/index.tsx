import { SupportContactShow } from "@/domains/Clients/SupportContacts"

interface ShowSupportContactProps {
	support_contact: Schema.ClientSupportContactsShow
	can_update?: boolean
}

const ShowSupportContact = ({ support_contact }: ShowSupportContactProps) => {
	return <SupportContactShow supportContact={ support_contact } />
}

export default ShowSupportContact
