export type Permissions = {
	index?: boolean
	show?: boolean
	create?: boolean
	update?: boolean
	delete?: boolean
	complete?: boolean
	approve?: boolean
	void?: boolean
	review?: boolean
	adjust?: boolean
}

export type JobTitleFormData = {
	job_title: Schema.EmployeeJobTitlesFormData
	permissions: {
		admin: boolean
		employee: Permissions
		client: Permissions
		doctor: Permissions
		vendor: Permissions
		timesheet: Permissions
		calendar_event: Permissions
		setting: Permissions
		incident_report: Permissions
		employee_training: Permissions
		requirement: Permissions
		time_off_request: Permissions
		mar_administration: Permissions
		mar_inventory: Permissions
	}
}

const emptyResourcePermissions: Permissions = {
	index: false,
	show: false,
	create: false,
	update: false,
	delete: false,
}

const emptyTrainingPermissions: Permissions = {
	...emptyResourcePermissions,
	complete: false,
}

const emptyTimeOffPermissions: Permissions = {
	...emptyResourcePermissions,
	approve: false,
}

const emptyMarAdministrationPermissions: Permissions = {
	...emptyResourcePermissions,
	void: false,
	review: false,
}

const emptyMarInventoryPermissions: Permissions = {
	...emptyResourcePermissions,
	adjust: false,
}

export const emptyPermissions: {
	permissions: JobTitleFormData["permissions"]
} = {
	permissions: {
		admin: false,
		employee: { ...emptyResourcePermissions },
		client: { ...emptyResourcePermissions },
		doctor: { ...emptyResourcePermissions },
		vendor: { ...emptyResourcePermissions },
		timesheet: { ...emptyResourcePermissions },
		calendar_event: { ...emptyResourcePermissions },
		setting: { ...emptyResourcePermissions },
		incident_report: { ...emptyResourcePermissions },
		employee_training: { ...emptyTrainingPermissions },
		requirement: { ...emptyResourcePermissions },
		time_off_request: { ...emptyTimeOffPermissions },
		mar_administration: { ...emptyMarAdministrationPermissions },
		mar_inventory: { ...emptyMarInventoryPermissions },
	},
}

export const emptyJobTitle: JobTitleFormData = {
	job_title: {
		name: "",
		description: "",
		department_id: null,
		department: {
			name: "",
			description: "",
			position: 0,
		},
	},
	...emptyPermissions,
}

export const permissionColumns: (keyof Permissions)[] = [
	"index",
	"show",
	"create",
	"update",
	"delete",
	"complete",
	"approve",
	"void",
	"review",
	"adjust",
]

type TableRow = {
	model: keyof Omit<JobTitleFormData["permissions"], "admin">
	label: string
	permissions: (keyof Permissions)[]
}

export const tableRows: TableRow[] = [
	{
		model: "employee",
		label: "Employees",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "client",
		label: "Clients",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "doctor",
		label: "Doctors",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "vendor",
		label: "Vendors",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "timesheet",
		label: "Payroll / Timesheets",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "calendar_event",
		label: "Calendar",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "setting",
		label: "Settings",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "incident_report",
		label: "Incident Reports",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "employee_training",
		label: "Trainings",
		permissions: ["index", "show", "create", "update", "delete", "complete"],
	},
	{
		model: "requirement",
		label: "Requirements",
		permissions: ["index", "show", "create", "update", "delete"],
	},
	{
		model: "time_off_request",
		label: "Time Off",
		permissions: ["index", "show", "create", "update", "delete", "approve"],
	},
	{
		model: "mar_administration",
		label: "Medication Administration",
		permissions: ["index", "show", "create", "update", "delete", "void", "review"],
	},
	{
		model: "mar_inventory",
		label: "Medication Inventory",
		permissions: ["index", "show", "create", "update", "delete", "adjust"],
	},
]
