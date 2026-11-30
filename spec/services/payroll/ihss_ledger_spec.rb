# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::IhssLedger do
  def stub_collector(intervals)
    Class.new(Payroll::WorkIntervalCollector) do
      def initialize(rows)
        @intervals = rows
      end

      def intervals_for_clients(client_ids:, range_start: nil, range_end: nil) # rubocop:disable Lint/UnusedMethodArgument
        @intervals.select { |work_interval| work_interval.client_ids.intersect?(client_ids.map(&:to_s)) }
      end
    end.new(intervals)
  end

  def interval(employee_id:, starts_at:, hours:, client_ids:, **attrs)
    Payroll::WorkInterval.new(
      id: attrs[:id] || SecureRandom.uuid,
      employee_id: employee_id,
      starts_at: starts_at,
      ends_at: starts_at + hours.hours,
      ihss: attrs.fetch(:ihss, true),
      ihss_hours: attrs[:ihss_hours],
      client_ids: client_ids,
    )
  end

  def ledger_for(intervals, client_ids:, mode: "shift", range_start: Time.zone.local(2024, 3, 1), range_end: Time.zone.local(2024, 4, 1))
    described_class.call(
      client_ids: client_ids,
      range_start: range_start,
      range_end: range_end,
      collector: stub_collector(intervals),
      assignment_mode: mode,
    )
  end

  let(:employee_id) { SecureRandom.uuid }

  describe "shift mode" do
    it "allocates the whole flagged shift when the month has room" do
      client = create(:client, ihss_authorized_hours: 40)
      shift = interval(employee_id:, starts_at: Time.zone.local(2024, 3, 11, 9), hours: 8, client_ids: [client.id])

      ledger = ledger_for([shift], client_ids: [client.id])

      expect(ledger.applied_hours(shift.id)).to eq(8.0)
      expect(ledger.requested_by_interval[shift.id]).to eq(8.0)
      expect(ledger.month_usage[client.id.to_s]["2024-03"]).to eq(authorized: 40.0, used: 8.0, remaining: 32.0, unmet: 0.0)
    end

    it "allocates the first requested hours of a partial IHSS shift" do
      client = create(:client, ihss_authorized_hours: 40)
      starts_at = Time.zone.local(2024, 3, 11, 9)
      shift = interval(employee_id:, starts_at:, hours: 8, client_ids: [client.id], ihss_hours: 3)

      ledger = ledger_for([shift], client_ids: [client.id])
      allocation = ledger.allocations_for(shift.id).sole

      expect(allocation.starts_at).to eq(starts_at)
      expect(allocation.ends_at).to eq(starts_at + 3.hours)
      expect(ledger.requested_by_interval[shift.id]).to eq(3.0)
    end

    it "splits an overflowing shift so only the remaining authorization is IHSS" do
      client = create(:client, ihss_authorized_hours: 10)
      first = interval(employee_id:, starts_at: Time.zone.local(2024, 3, 11, 9), hours: 8, client_ids: [client.id])
      second = interval(employee_id:, starts_at: Time.zone.local(2024, 3, 12, 9), hours: 8, client_ids: [client.id])

      ledger = ledger_for([second, first], client_ids: [client.id])

      expect(ledger.applied_hours(first.id)).to eq(8.0)
      expect(ledger.applied_hours(second.id)).to eq(2.0)
      expect(ledger.month_usage[client.id.to_s]["2024-03"]).to eq(authorized: 10.0, used: 10.0, remaining: 0.0, unmet: 6.0)
    end

    it "splits a multi-client shift only among clients with authorization" do
      authorized = create(:client, ihss_authorized_hours: 40)
      unauthorized = create(:client, ihss_authorized_hours: nil)
      shift = interval(
        employee_id:, starts_at: Time.zone.local(2024, 3, 11, 9), hours: 8, client_ids: [authorized.id, unauthorized.id],
      )

      ledger = ledger_for([shift], client_ids: [authorized.id, unauthorized.id])

      expect(ledger.allocations_for(shift.id).map(&:client_id)).to eq([authorized.id.to_s])
      expect(ledger.applied_hours(shift.id)).to eq(8.0)
    end

    it "charges each calendar month its own authorization across a month boundary" do
      client = create(:client, ihss_authorized_hours: 3)
      overnight = interval(employee_id:, starts_at: Time.zone.local(2024, 3, 31, 20), hours: 8, client_ids: [client.id])

      ledger = ledger_for([overnight], client_ids: [client.id], range_end: Time.zone.local(2024, 4, 2))
      allocations = ledger.allocations_for(overnight.id)

      expect(allocations.map { |allocation| [allocation.starts_at, allocation.hours] }).to eq(
        [[Time.zone.local(2024, 3, 31, 20), 3.0], [Time.zone.local(2024, 4, 1, 0), 3.0]],
      )
      expect(ledger.month_usage[client.id.to_s]["2024-03"]).to include(used: 3.0, unmet: 1.0)
      expect(ledger.month_usage[client.id.to_s]["2024-04"]).to include(used: 3.0, unmet: 1.0)
    end

    it "consumes one client's authorization chronologically across employees" do
      client = create(:client, ihss_authorized_hours: 10)
      earlier = interval(employee_id: SecureRandom.uuid, starts_at: Time.zone.local(2024, 3, 1, 9), hours: 8, client_ids: [client.id])
      later = interval(employee_id: SecureRandom.uuid, starts_at: Time.zone.local(2024, 3, 2, 9), hours: 8, client_ids: [client.id])

      ledger = ledger_for([later, earlier], client_ids: [client.id])

      expect(ledger.applied_hours(earlier.id)).to eq(8.0)
      expect(ledger.applied_hours(later.id)).to eq(2.0)
    end

    it "leaves unflagged shifts unallocated" do
      client = create(:client, ihss_authorized_hours: 40)
      shift = interval(employee_id:, starts_at: Time.zone.local(2024, 3, 11, 9), hours: 8, client_ids: [client.id], ihss: false)

      ledger = ledger_for([shift], client_ids: [client.id])

      expect(ledger.allocations_for(shift.id)).to be_empty
      expect(ledger.requested_by_interval).to be_empty
    end
  end

  describe "period mode" do
    let(:employee) { create(:employee) }
    let(:pay_period) { create(:pay_period, starts_at: Date.new(2024, 3, 11), ends_at: Date.new(2024, 3, 17)) }

    it "consumes period assignments chronologically against matching client intervals" do
      client = create(:client, ihss_authorized_hours: 80)
      other_client = create(:client, ihss_authorized_hours: 80)
      create(:ihss_period_assignment, pay_period:, employee:, client:, hours: 6.0)
      first = interval(employee_id: employee.id, starts_at: Time.zone.local(2024, 3, 11, 9), hours: 8, client_ids: [client.id], ihss: false)
      second = interval(employee_id: employee.id, starts_at: Time.zone.local(2024, 3, 12, 9), hours: 8, client_ids: [other_client.id], ihss: false)

      ledger = ledger_for([first, second], client_ids: [client.id, other_client.id], mode: "period")

      expect(ledger.applied_hours(first.id)).to eq(6.0)
      expect(ledger.applied_hours(second.id)).to eq(0.0)
    end

    it "consumes multi-client assignments in stable client id order" do
      first_client = create(:client, ihss_authorized_hours: 80)
      second_client = create(:client, ihss_authorized_hours: 80)
      low_id, high_id = [first_client.id.to_s, second_client.id.to_s].minmax
      create(:ihss_period_assignment, pay_period:, employee:, client_id: low_id, hours: 3.0)
      create(:ihss_period_assignment, pay_period:, employee:, client_id: high_id, hours: 5.0)
      multi = interval(employee_id: employee.id, starts_at: Time.zone.local(2024, 3, 11, 9), hours: 8, client_ids: [high_id, low_id], ihss: false)

      ledger = ledger_for([multi], client_ids: [low_id, high_id], mode: "period")

      expect(ledger.allocations_for(multi.id).map { |allocation| [allocation.client_id, allocation.hours] }).to eq(
        [[low_id, 3.0], [high_id, 5.0]],
      )
    end

    it "caps period assignments at the client's monthly authorization" do
      client = create(:client, ihss_authorized_hours: 10)
      create(:ihss_period_assignment, pay_period:, employee:, client:, hours: 16.0)
      shifts = [11, 12].map do |day|
        interval(employee_id: employee.id, starts_at: Time.zone.local(2024, 3, day, 9), hours: 8, client_ids: [client.id], ihss: false)
      end

      ledger = ledger_for(shifts, client_ids: [client.id], mode: "period")

      expect(shifts.map { |shift| ledger.applied_hours(shift.id) }).to eq([8.0, 2.0])
      expect(ledger.month_usage[client.id.to_s]["2024-03"]).to include(used: 10.0, remaining: 0.0)
    end

    it "shares one monthly authorization across two semi-monthly periods" do
      client = create(:client, ihss_authorized_hours: 10)
      first_period = create(:pay_period, starts_at: Date.new(2024, 3, 1), ends_at: Date.new(2024, 3, 15))
      second_period = create(:pay_period, starts_at: Date.new(2024, 3, 16), ends_at: Date.new(2024, 3, 31))
      create(:ihss_period_assignment, pay_period: first_period, employee:, client:, hours: 8.0)
      create(:ihss_period_assignment, pay_period: second_period, employee:, client:, hours: 8.0)
      first = interval(employee_id: employee.id, starts_at: Time.zone.local(2024, 3, 4, 9), hours: 8, client_ids: [client.id], ihss: false)
      second = interval(employee_id: employee.id, starts_at: Time.zone.local(2024, 3, 18, 9), hours: 8, client_ids: [client.id], ihss: false)

      ledger = ledger_for(
        [first, second],
        client_ids: [client.id],
        mode: "period",
        range_start: Time.zone.local(2024, 3, 1),
        range_end: Time.zone.local(2024, 4, 1),
      )

      expect(ledger.applied_hours(first.id)).to eq(8.0)
      expect(ledger.applied_hours(second.id)).to eq(2.0)
      expect(ledger.month_usage[client.id.to_s]["2024-03"]).to include(used: 10.0, remaining: 0.0)
    end
  end

  it "reports per-client hours inside a window" do
    client = create(:client, ihss_authorized_hours: 40)
    shifts = [10, 11].map do |day|
      interval(employee_id:, starts_at: Time.zone.local(2024, 3, day, 9), hours: 8, client_ids: [client.id])
    end

    ledger = ledger_for(shifts, client_ids: [client.id])

    expect(ledger.client_hours_within(Time.zone.local(2024, 3, 11), Time.zone.local(2024, 3, 18))).to eq(client.id.to_s => 8.0)
  end
end
