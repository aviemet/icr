# frozen_string_literal: true

module Employees
  class ShowPath
    def self.call(employee, tab: nil)
      new(employee, tab: tab).call
    end

    def self.status_path(employee)
      new(employee).status_path
    end

    def initialize(employee, tab: nil)
      @employee = employee
      @tab = tab
    end

    def call
      path = if @employee.pipeline?
               Rails.application.routes.url_helpers.applicant_path(@employee)
             else
               Rails.application.routes.url_helpers.employee_path(@employee)
             end
      return path if @tab.blank?

      "#{path}?tab=#{@tab}"
    end

    def status_path
      if @employee.pipeline?
        Rails.application.routes.url_helpers.status_applicant_path(@employee)
      else
        Rails.application.routes.url_helpers.status_employee_path(@employee)
      end
    end
  end
end
