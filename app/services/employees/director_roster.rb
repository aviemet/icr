class Employees::DirectorRoster
  def self.call
    new.call
  end

  def self.current?(employee)
    return false if employee.blank?
    return false unless employee.employed?

    job_title = Employee::JobTitle.find_by(slug: "director")
    return false if job_title.nil?

    employee.job_title&.id == job_title.id
  end

  def call
    job_title = Employee::JobTitle.find_by(slug: "director")
    return Employee.none if job_title.nil?

    Employee.actively_employed
      .joins(:active_employees_job_title)
      .where(employees_job_titles: { job_title_id: job_title.id })
      .joins(:person)
      .includes(:person)
      .order("people.last_name ASC", "people.first_name ASC")
  end
end
