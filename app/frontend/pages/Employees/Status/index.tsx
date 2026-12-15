import { EmployeeStatusDesk } from "@/domains/Employees/StatusChange"

interface StatusProps {
	employee: Schema.EmployeesShow
}

const Status = ({ employee }: StatusProps) => {
	return <EmployeeStatusDesk employee={ employee } />
}

export default Status
