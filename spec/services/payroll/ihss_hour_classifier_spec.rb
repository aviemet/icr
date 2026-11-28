# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::IhssHourClassifier do
  def interval(starts_at:, ends_at:, **attrs)
    Payroll::WorkInterval.new(
      id: attrs[:id] || "shift-1",
      employee_id: "employee-1",
      starts_at: starts_at,
      ends_at: ends_at,
      ihss: attrs.fetch(:ihss, true),
      client_ids: ["client-1"],
    )
  end

  def ledger_with(allocations)
    Payroll::IhssLedger::Result.new(allocations: allocations, requested_by_interval: {}, month_usage: {})
  end

  def allocation(starts_at, ends_at)
    Payroll::IhssLedger::Allocation.new(starts_at: starts_at, ends_at: ends_at, client_id: "client-1")
  end

  let(:shift_start) { Time.zone.local(2024, 3, 11, 9) }

  it "splits an interval into IHSS and company pieces from ledger allocations" do
    work = interval(starts_at: shift_start, ends_at: shift_start + 8.hours)
    ledger = ledger_with("shift-1" => [allocation(shift_start, shift_start + 3.hours)])

    result = described_class.call(intervals: [work], ledger: ledger)

    expect(result.map { |piece| [piece.ihss?, piece.duration_hours, piece.consuming_client_id] }).to eq(
      [[true, 3.0, "client-1"], [false, 5.0, nil]],
    )
  end

  it "applies only the allocation overlap for a clipped piece of the interval" do
    piece = interval(starts_at: shift_start + 2.hours, ends_at: shift_start + 8.hours)
    ledger = ledger_with("shift-1" => [allocation(shift_start, shift_start + 4.hours)])

    result = described_class.call(intervals: [piece], ledger: ledger)

    expect(result.map { |row| [row.ihss?, row.duration_hours] }).to eq([[true, 2.0], [false, 4.0]])
  end

  it "marks a flagged interval without allocations as company hours" do
    work = interval(starts_at: shift_start, ends_at: shift_start + 8.hours)

    result = described_class.call(intervals: [work], ledger: ledger_with({}))

    expect(result.map(&:ihss?)).to eq([false])
  end
end
