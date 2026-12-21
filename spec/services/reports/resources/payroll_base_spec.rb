# frozen_string_literal: true

require "rails_helper"

RSpec.describe Reports::Resources::PayrollBase do
  let(:admin) { create(:user, :admin) }
  let(:pay_period) do
    period_start, period_end = Payroll::Period.period_dates(Date.new(2024, 3, 15))
    PayPeriod.for_period_dates(period_start, period_end)
  end

  before do
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
    Setting.payroll_period_day = "monday"
    Setting.overtime_weekly_hours = 40
    Setting.overtime_daily_hours = 8
  end

  def shift_for(employee, starts_at, hours)
    timesheet = Timesheet.find_or_create_by!(pay_period: pay_period, employee: employee)
    event = create(:calendar_event, starts_at: starts_at, ends_at: starts_at + hours.hours)
    create(:shift, employee: employee, timesheet: timesheet, calendar_event: event)
  end

  def shift_with_clients(clients, starts_at, hours, **attributes)
    event = create(:calendar_event, starts_at: starts_at, ends_at: starts_at + hours.hours)
    clients.each { |client| create(:event_participant, calendar_event: event, participant: client) }
    create(:shift, calendar_event: event, **attributes)
  end

  def records_for(resource, user, raw_filters = {})
    resource.records(user, resource.cast_filters({ "pay_period" => pay_period.slug }.merge(raw_filters)))
  end

  describe Reports::Resources::PayrollHoursSummary do
    it "reports the same employee population and hours as the pay period" do
      first = create(:employee, :employed)
      second = create(:employee, :employed)
      create(:employee, :employed)
      shift_for(first, Time.zone.local(2024, 3, 13, 9), 10)
      shift_for(second, Time.zone.local(2024, 3, 14, 9), 6)

      rows = records_for(described_class, admin)
      hours = Payroll::EmployeePeriodHours.call(pay_period, pay_period.employee_ids)

      expect(rows.map { |row| row.employee.id }).to match_array(pay_period.employee_ids)
      expect(rows.to_h { |row| [row.employee.id.to_s, row.hour(:ot_hours)] })
        .to eq(hours.transform_values { |employee_hours| employee_hours[:ot_hours] })
    end

    it "reads snapshot employee hours after calculate" do
      employee = create(:employee, :employed)
      shift_for(employee, Time.zone.local(2024, 3, 13, 9), 8)
      pay_period.calculate!(admin)
      snapshot = Payroll::SnapshotHours.call(pay_period)
      allow(Payroll::EmployeePeriodHours).to receive(:call).and_call_original

      rows = records_for(described_class, admin)

      expect(rows.first.hour(:regular_hours)).to eq(snapshot[employee.id.to_s][:regular_hours])
      expect(Payroll::EmployeePeriodHours).not_to have_received(:call)
    end

    it "limits rows to employees the requester can see" do
      job_title = create(:job_title)
      job_title.add_role(:index, Timesheet)
      own_employee = create(:employee, :employed)
      own_employee.assign_job_title(job_title)
      user = create(:user, person: own_employee.person)
      other_employee = create(:employee, :employed)
      shift_for(own_employee, Time.zone.local(2024, 3, 13, 9), 8)
      shift_for(other_employee, Time.zone.local(2024, 3, 13, 9), 8)

      rows = records_for(described_class, user)

      expect(rows.map { |row| row.employee.id }).to eq([own_employee.id])
    end
  end

  describe Reports::Resources::OvertimeDetail do
    it "lists only shifts that earned overtime with the engine's per-shift hours" do
      employee = create(:employee, :employed)
      long_shift = shift_for(employee, Time.zone.local(2024, 3, 13, 9), 10)
      shift_for(employee, Time.zone.local(2024, 3, 14, 9), 8)

      rows = records_for(described_class, admin)

      expect(rows.map { |row| row.occurrence.shift_id }).to eq([long_shift.id])
      expect(rows.first.ot_hours).to eq(2.0)
      expect(rows.first.double_time_hours).to eq(0.0)
    end
  end

  describe Reports::Resources::TimesheetApprovalStatus do
    it "uses the pay period population for its rows" do
      employee = create(:employee, :employed)
      shift_for(employee, Time.zone.local(2024, 3, 13, 9), 8)
      shift_for(employee, Time.zone.local(2024, 3, 14, 9), 8)

      rows = records_for(described_class, admin)

      expect(rows.map { |row| row.employee.id }).to match_array(pay_period.employee_ids)
      expect(rows.first.shift_count).to eq(2)
      expect(rows.first.unreviewed_count).to eq(2)
    end
  end

  describe Reports::Resources::IhssMonthlyUtilization do
    before { Setting.ihss_assignment_mode = "shift" }

    it "reports each month of the range with ledger usage and utilization" do
      client = create(:client, ihss_authorized_hours: 10)
      shift_with_clients([client], Time.zone.local(2024, 3, 11, 9), 4, ihss: true)
      filters = described_class.cast_filters("date_range" => { "start" => "2024-03-01", "end" => "2024-04-30" })

      rows = described_class.records(admin, filters)

      expect(rows.map(&:month)).to eq(%w[2024-03 2024-04])
      expect(rows.first.usage).to include(authorized: 10.0, used: 4.0, remaining: 6.0)
      expect(rows.first.utilization_percent).to eq(40.0)
      expect(rows.second.usage).to include(used: 0.0, remaining: 10.0)
    end
  end

  describe Reports::Resources::ServiceHoursByClient do
    it "credits a shared shift's full duration to each participant and counts it as shared" do
      first = create(:client)
      second = create(:client)
      shift_with_clients([first, second], Time.zone.local(2024, 3, 11, 9), 6)
      shift_with_clients([first], Time.zone.local(2024, 3, 12, 9), 2)
      filters = described_class.cast_filters("date_range" => { "start" => "2024-03-01", "end" => "2024-03-31" })

      rows = described_class.records(admin, filters).index_by { |row| row.client.id }

      expect(rows[first.id]).to have_attributes(occurrence_count: 2, hours: 8.0, shared_hours: 6.0)
      expect(rows[second.id]).to have_attributes(occurrence_count: 1, hours: 6.0, shared_hours: 6.0)
    end

    it "keeps finalized-period hours on the service type rules frozen at finalize" do
      client = create(:client)
      service_type = create(:service_type, name: "Respite", billable: true)
      shift_with_clients([client], Time.zone.local(2024, 3, 12, 9), 4, service_type:)
      shift_with_clients([client], Time.zone.local(2024, 3, 19, 9), 2, service_type:)
      pay_period.calculate!(admin)
      pay_period.finalize!(admin)
      service_type.update!(name: "Respite Care", billable: false)
      filters = described_class.cast_filters("date_range" => { "start" => "2024-03-01", "end" => "2024-03-31" })

      rows = described_class.records(admin, filters)

      expect(rows.map { |row| [row.service_type_name, row.billable, row.hours] }).to contain_exactly(
        ["Respite", true, 4.0],
        ["Respite Care", false, 2.0],
      )
    end
  end

  describe Reports::Resources::ShiftDetailLog do
    it "reads finalized-period occurrences from the rules frozen at finalize" do
      client = create(:client)
      service_type = create(:service_type, name: "Respite", billable: true)
      finalized_shift = shift_with_clients([client], Time.zone.local(2024, 3, 12, 9), 4, service_type:)
      open_shift = shift_with_clients([client], Time.zone.local(2024, 3, 19, 9), 2, service_type:)
      pay_period.calculate!(admin)
      pay_period.finalize!(admin)
      service_type.update!(name: "Respite Care", billable: false)
      filters = described_class.cast_filters("date_range" => { "start" => "2024-03-01", "end" => "2024-03-31" })

      rows = described_class.records(admin, filters).index_by(&:shift_id)

      expect(described_class.row_values(rows.fetch(finalized_shift.id), %w[service_type billable])).to eq(["Respite", true])
      expect(described_class.row_values(rows.fetch(open_shift.id), %w[service_type billable])).to eq(["Respite Care", false])
    end
  end
end
