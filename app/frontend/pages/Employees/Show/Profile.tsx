import { EmployeeProfile } from "@/domains/Employees/Profile"

import { type ShowEmployeeProps } from "."

const Profile = ({ employee, matching_tag_options = [] }: ShowEmployeeProps) => {
	return <EmployeeProfile employee={ employee } matchingTagOptions={ matching_tag_options } />
}

export default Profile
