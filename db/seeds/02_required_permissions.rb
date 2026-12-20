[
  "Executive",
  "Administrative",
  "Hourly",
  "Human Resources",
].each_with_index do |name, index|
  department = Employee::Department.find_or_initialize_by(name: name)
  department.position = index + 1 if department.new_record?
  department.save!
end

departments = Employee::Department.where(name: [
  "Executive",
  "Administrative",
  "Hourly",
  "Human Resources",
]).index_by(&:name)

job_title_defaults = [
  {
    name: "Attendant",
    description: "Frontline hourly employee",
    department: "Hourly",
    permissions: {
      "admin" => false,
      "client" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "household" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "employee" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "doctor" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "vendor" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "timesheet" => { "index" => false, "show" => true, "create" => false, "update" => false, "delete" => false },
      "calendar_event" => { "index" => false, "show" => true, "create" => false, "update" => false, "delete" => false },
      "setting" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "incident_report" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "employee_training" => { "index" => false, "show" => true, "create" => false, "update" => false, "delete" => false, "complete" => false },
      "report_definition" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "report_request" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "compliance_form_template" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "compliance_form_submission" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "service_type" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "time_off_request" => {
        "index" => false,
        "show" => true,
        "create" => true,
        "update" => true,
        "delete" => false,
        "approve" => false,
      },
      "on_call_log" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "mar_administration" => {
        "index" => false,
        "show" => true,
        "create" => true,
        "update" => true,
        "delete" => false,
        "void" => false,
        "review" => false,
      },
      "mar_inventory" => { "index" => false, "show" => true, "create" => true, "update" => false, "delete" => false, "adjust" => false },
    },
  },
  {
    name: "Facilitator",
    description: "Manages clients and employees",
    department: "Administrative",
    permissions: {
      "admin" => false,
      "client" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "household" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "employee" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "doctor" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "vendor" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "timesheet" => { "index" => false, "show" => true, "create" => false, "update" => true, "delete" => false },
      "calendar_event" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "setting" => { "index" => false, "show" => false, "create" => false, "update" => false, "delete" => false },
      "incident_report" => { "index" => true, "show" => true, "create" => true, "update" => true, "delete" => false },
      "employee_training" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false, "complete" => true },
      "report_definition" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "report_request" => { "index" => true, "show" => true, "create" => true, "update" => false, "delete" => false },
      "compliance_form_template" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "compliance_form_submission" => { "index" => true, "show" => true, "create" => true, "update" => true, "delete" => false },
      "service_type" => { "index" => true, "show" => true, "create" => false, "update" => false, "delete" => false },
      "time_off_request" => {
        "index" => true,
        "show" => true,
        "create" => true,
        "update" => true,
        "delete" => false,
        "approve" => true,
      },
      "on_call_log" => { "index" => true, "show" => true, "create" => true, "update" => true, "delete" => false },
      "mar_administration" => {
        "index" => true,
        "show" => true,
        "create" => true,
        "update" => true,
        "delete" => false,
        "void" => true,
        "review" => true,
      },
      "mar_inventory" => { "index" => true, "show" => true, "create" => true, "update" => true, "delete" => false, "adjust" => false },
    },
  },
  {
    name: "Director",
    description: "Broad operational access",
    department: "Executive",
    permissions: {
      "admin" => true,
    },
  },
]

job_title_defaults.each_with_index do |attributes, index|
  job_title = Employee::JobTitle.find_or_initialize_by(name: attributes[:name])
  job_title.position = index + 1 if job_title.new_record?
  job_title.description = attributes[:description]
  job_title.department = departments.fetch(attributes[:department])
  job_title.save!

  Employee::JobTitle::SyncPermissions.call(job_title, attributes[:permissions])
end

Employee::Department.find_by(name: "Support")&.destroy!

Rails.logger.info "[seeds] departments, job titles, and default permissions"
