# frozen_string_literal: true

module Payroll
  class ReviewPayload
    def self.attach_last_editors(occurrences, shifts:)
      last_editors = Payroll::ShiftLastEditors.call(shifts)
      occurrences.each do |occurrence|
        occurrence.instance_variable_set(:@_last_editor, last_editors[occurrence.calendar_event_id.to_s])
      end
      occurrences
    end

    def self.employee_hours(hours)
      hours.except(:shift_ot_hours, :shift_double_time_hours, :client_ihss_hours, :client_hours)
    end

    def self.ihss_for_clients(context, clients)
      client_ids = clients.map(&:id)
      result = context.ihss_usage(client_ids: client_ids)
      client_names = clients.to_h do |client|
        [client.id.to_s, client.full_name.presence || client.name]
      end
      { month_usage: result.month_usage, applied: context.applied_by_occurrence, client_names: client_names, hours_by_client: result.hours_by_client }
    end
  end
end
