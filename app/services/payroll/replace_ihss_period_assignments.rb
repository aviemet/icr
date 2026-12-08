# frozen_string_literal: true

module Payroll
  class ReplaceIhssPeriodAssignments
    class AuthorizationExceeded < StandardError
      attr_reader :client_id, :client_name, :month, :authorized_hours, :assigned_hours, :remaining_hours

      def initialize(client:, month:, authorized_hours:, assigned_hours:, remaining_hours:)
        @client_id = client.id
        @client_name = client.full_name.presence || client.name || client.id.to_s
        @month = month
        @authorized_hours = authorized_hours
        @assigned_hours = assigned_hours
        @remaining_hours = remaining_hours
        super("IHSS assignments exceed authorized hours for client #{@client_id} in #{month}")
      end
    end

    class WorkedHoursExceeded < StandardError
      attr_reader :employee_id, :employee_name, :client_id, :client_name, :assigned_hours, :worked_hours

      def initialize(employee:, client:, assigned_hours:, worked_hours:)
        @employee_id = employee.id
        @employee_name = employee.full_name.presence || employee.name || employee.id.to_s
        @client_id = client.id
        @client_name = client.full_name.presence || client.name || client.id.to_s
        @assigned_hours = assigned_hours
        @worked_hours = worked_hours
        super(
          "IHSS assignment exceeds worked hours for employee #{@employee_id} " \
          "with client #{@client_id}",
        )
      end
    end

    def self.call(period:, rows:, client_id: nil)
      new(period: period, rows: rows, client_id: client_id).call
    end

    def initialize(period:, rows:, client_id: nil)
      @period = period
      @rows = Array(rows)
      @client_id = client_id&.to_s.presence
    end

    def call
      raise ArgumentError, "period finalized" if @period.finalized?

      ActiveRecord::Base.transaction do
        proposed = proposed_rows
        assigned_by_client = proposed.each_with_object(Hash.new(0.0)) do |row, hash|
          hash[row[:client_id]] += row[:hours]
        end

        destroy_scope.find_each(&:destroy!)
        assert_authorized!(assigned_by_client)
        assert_worked_hours!(proposed)

        proposed.each do |row|
          Payroll::IhssPeriodAssignment.create!(
            pay_period_id: @period.id,
            employee_id: row[:employee_id],
            client_id: row[:client_id],
            hours: row[:hours],
          )
        end
      end

      @period.invalidate_calculation!
    end

    private

    def destroy_scope
      scope = Payroll::IhssPeriodAssignment.where(pay_period_id: @period.id)
      return scope if @client_id.blank?

      scope.where(client_id: @client_id)
    end

    def proposed_rows
      @rows.filter_map do |row|
        employee_id = row[:employee_id].presence || row["employee_id"]
        client_id = (row[:client_id].presence || row["client_id"]).to_s
        hours = (row[:hours].presence || row["hours"]).to_f
        next if employee_id.blank? || client_id.blank? || hours <= 0
        next if @client_id.present? && client_id != @client_id

        { employee_id: employee_id, client_id: client_id, hours: hours }
      end
    end

    def assert_worked_hours!(proposed)
      return if proposed.empty?

      worked = IhssPeriodAssignmentBoard.worked_hours_by_pair(@period)
      employees = Employee.where(id: proposed.map { |row| row[:employee_id] }).index_by { |employee| employee.id.to_s }
      clients = Client.where(id: proposed.map { |row| row[:client_id] }).index_by { |client| client.id.to_s }

      proposed.each do |row|
        key = "#{row[:employee_id]}:#{row[:client_id]}"
        worked_hours = worked.fetch(key, 0.0)
        next if row[:hours] <= worked_hours

        raise WorkedHoursExceeded.new(
          employee: employees.fetch(row[:employee_id].to_s),
          client: clients.fetch(row[:client_id].to_s),
          assigned_hours: row[:hours],
          worked_hours: worked_hours,
        )
      end
    end

    def assert_authorized!(assigned_by_client)
      return if assigned_by_client.empty?

      months = ClientPeriodIhssHours.months_for(@period)
      window = Hours::PeriodWindow.for(@period)
      clients = Client.where(id: assigned_by_client.keys).index_by { |client| client.id.to_s }
      ledger = IhssLedger.call(
        client_ids: assigned_by_client.keys,
        range_start: window.starts_at.beginning_of_month,
        range_end: window.ends_at,
      )

      assigned_by_client.each do |client_id, assigned|
        client = clients.fetch(client_id)
        authorized = client.ihss_authorized_hours
        if authorized.blank? || authorized.to_f <= 0
          raise AuthorizationExceeded.new(
            client: client,
            month: months.first,
            authorized_hours: 0.0,
            assigned_hours: assigned,
            remaining_hours: 0.0,
          )
        end

        months.each do |month|
          used_elsewhere = ledger.month_usage.dig(client_id, month, :used).to_f
          remaining = authorized.to_f - used_elsewhere
          next if assigned <= remaining

          raise AuthorizationExceeded.new(
            client: client,
            month: month,
            authorized_hours: authorized.to_f,
            assigned_hours: assigned,
            remaining_hours: [remaining, 0.0].max.round(2),
          )
        end
      end
    end
  end
end
