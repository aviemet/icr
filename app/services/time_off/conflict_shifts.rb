# frozen_string_literal: true

module TimeOff
  class ConflictShifts
    Conflict = Data.define(
      :calendar_event_id,
      :shift_id,
      :name,
      :starts_at,
      :ends_at,
      :client_names,
      :eligible_employees,
    )

    def self.call(request)
      new(request).call
    end

    def self.window_for(request)
      [request.starts_at, request.ends_at]
    end

    def initialize(request)
      @request = request
    end

    def call
      range_start, range_end = self.class.window_for(@request)
      employee = @request.employee
      return [] if employee.blank? || range_start.blank? || range_end.blank?

      work_events = employee.schedule_events_between(range_start, range_end).select { |event|
        shift = event.shift
        next false if shift.blank?
        next false if shift.employee_id != employee.id
        next false if TimeOff::LeaveKind.leave_slug?(shift.service_type&.slug)

        true
      }
      return [] if work_events.empty?

      occurrences = Calendar::Event.schedule_occurrences_in(
        work_events,
        range_start: range_start,
        range_end: range_end,
      ).select { |occurrence|
        occurrence.starts_at < range_end && occurrence.ends_at > range_start
      }

      seen = {}
      occurrences.filter_map { |occurrence|
        shift = occurrence.shift
        next if shift.blank?
        next if seen[shift.id]

        seen[shift.id] = true
        clients = occurrence.clients.to_a
        Conflict.new(
          calendar_event_id: occurrence.master_id,
          shift_id: shift.id,
          name: occurrence.name.presence || shift.service_type&.name || "Shift",
          starts_at: occurrence.starts_at,
          ends_at: occurrence.ends_at,
          client_names: clients.filter_map(&:name).uniq,
          eligible_employees: eligible_employees_for(clients, exclude_employee_id: employee.id),
        )
      }
    end

    private

    def eligible_employees_for(clients, exclude_employee_id:)
      seen = {}
      employees = []

      push = ->(employee) {
        next if employee.blank?
        next if employee.id == exclude_employee_id
        next if seen[employee.id]

        seen[employee.id] = true
        employees << employee
      }

      clients.each do |client|
        ClientsAttendant.current.where(client_id: client.id).includes(attendant: :person).find_each do |row|
          push.call(row.attendant)
        end
        push.call(client.current_manager)
      end

      Employees::DirectorRoster.call.includes(:person).find_each do |director|
        push.call(director)
      end

      employees
    end
  end
end
