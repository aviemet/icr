module EmployeeUserHelpers
  def employee_user_with_roles(*roles)
    job_title = create(:job_title)
    roles.each { |action, resource| job_title.add_role(action, resource) }
    employee = create(:employee, :employed)
    employee.assign_job_title(job_title)
    create(:user, person: create(:person, employee: employee))
  end
end

RSpec.configure do |config|
  config.include EmployeeUserHelpers, type: :policy
end
