class Caseloads::FacilitatorRoster
  def self.call
    new.call
  end

  def call
    job_title = Employee::JobTitle.find_by(slug: "facilitator")
    return Employee.none if job_title.nil?

    Employee.actively_employed
      .joins(:active_employees_job_title)
      .where(employees_job_titles: { job_title_id: job_title.id })
      .joins(:person)
      .includes(:person)
      .order("people.last_name ASC", "people.first_name ASC")
  end
end
