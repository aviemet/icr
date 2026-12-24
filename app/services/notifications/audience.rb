# frozen_string_literal: true

module Notifications
  class Audience
    def self.call(rule, **context)
      new(rule, **context).call
    end

    def self.timesheet_approver_employee_ids
      job_title_ids = Employee::JobTitle.with_role(:update, Timesheet).select(:id)
      employee_ids_holding(job_title_ids)
    end

    def self.employee_ids_holding(job_title_ids)
      Employee
        .actively_employed
        .joins(:active_employees_job_title)
        .where(employees_job_titles: { job_title_id: job_title_ids })
        .distinct
        .pluck(:id)
    end

    def self.users_for(employee_ids)
      return [] if employee_ids.empty?

      User.joins(:person).where(people: { id: Employee.where(id: employee_ids).select(:person_id) }).distinct.to_a
    end

    def self.merge(*audiences)
      audiences.each_with_object({}) do |audience, merged|
        audience.each { |user, channels| merged[user] = (Array(merged[user]) | channels) }
      end
    end

    def initialize(rule, clients: [], client: nil, employee: nil, at: Time.current)
      @rule = rule
      @clients = [*clients, client].compact.uniq
      @employee = employee
      @at = at
    end

    def call
      self.class.merge(*rule.recipients.map { |recipient| users_for(recipient).index_with { recipient.channels } })
    end

    private

    attr_reader :rule, :clients, :employee, :at

    def users_for(recipient)
      return self.class.users_for(self.class.employee_ids_holding([recipient.job_title_id])) if recipient.job_title_id
      return User.with_role(:admin).to_a if recipient.relationship == "admins"

      self.class.users_for(employee_ids_for(recipient.relationship).uniq)
    end

    def employee_ids_for(relationship)
      case relationship
      when "attendant_on_shift" then clients.flat_map { |client| Clients::OnShift.call(client, at:).pluck(:employee_id) }
      when "client_facilitator" then ClientsManager.current.where(client_id: clients.map(&:id)).pluck(:manager_id)
      when "on_call" then [OnCall::CurrentAssignment.call(time: at)&.employee&.id].compact
      when "acting_employee" then [employee&.id].compact
      when "timesheet_approvers" then self.class.timesheet_approver_employee_ids
      else []
      end
    end
  end
end
