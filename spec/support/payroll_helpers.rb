module PayrollSpecHelpers
  def pay_period_for(date)
    period_start, period_end = Payroll::Period.period_dates(date)
    PayPeriod.for_period_dates(period_start, period_end)
  end

  def stub_collector(intervals)
    Class.new(Payroll::WorkIntervalCollector) do
      def initialize(rows)
        @intervals = rows
      end

      def intervals_for(pay_period:, employee_ids:, range_start: nil, range_end: nil) # rubocop:disable Lint/UnusedMethodArgument
        @intervals.select { |work_interval| employee_ids.include?(work_interval.employee_id) }
      end

      def intervals_for_clients(client_ids:, range_start: nil, range_end: nil) # rubocop:disable Lint/UnusedMethodArgument
        @intervals.select { |work_interval| work_interval.client_ids.intersect?(client_ids.map(&:to_s)) }
      end
    end.new(intervals)
  end

  def work_interval(employee, date, start_hour, end_hour, **attrs)
    end_date = attrs[:end_date] || date
    Payroll::WorkInterval.new(
      id: attrs[:id] || SecureRandom.uuid,
      employee_id: employee.id,
      starts_at: Time.zone.local(date.year, date.month, date.day, start_hour, 0, 0),
      ends_at: Time.zone.local(end_date.year, end_date.month, end_date.day, end_hour, 0, 0),
      service_type: attrs[:service_type],
      ihss: attrs.fetch(:ihss, false),
      client_ids: attrs[:client_ids] || [],
      consuming_client_id: attrs[:consuming_client_id],
    )
  end

  def create_discrete_shifts(employee:, starts:, ihss: false)
    starts.map do |master_starts|
      event = create(
        :calendar_event,
        starts_at: master_starts,
        ends_at: master_starts + 8.hours,
      )
      create(:shift, employee: employee, calendar_event: event, ihss: ihss)
    end
  end
end

RSpec.configure do |config|
  config.include PayrollSpecHelpers
end
