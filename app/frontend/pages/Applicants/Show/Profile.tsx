import { EmployeeProfile } from "@/domains/Employees/Profile"

import { type ShowApplicantProps } from "."

const Profile = ({ employee }: ShowApplicantProps) => {
	return <EmployeeProfile employee={ employee } />
}

export default Profile
