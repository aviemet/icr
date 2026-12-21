# frozen_string_literal: true

require "rails_helper"

RSpec.describe Payroll::ServiceTypeRules do
  let(:service_type) { create(:service_type, name: "Respite", billable: true) }
  let(:finalized_period) do
    build_stubbed(
      :pay_period,
      starts_at: Time.zone.local(2024, 3, 11),
      ends_at: Time.zone.local(2024, 3, 17).end_of_day,
      finalized_at: Time.zone.local(2024, 3, 18),
      config_snapshot: {
        "service_type_rules" => {
          service_type.id => { "name" => "Respite", "billable" => true, "payable" => true },
        },
      },
    )
  end

  def occurrence_at(starts_at)
    instance_double(
      Payroll::ShiftOccurrence,
      starts_at: starts_at,
      service_type_id: service_type.id,
      service_type: service_type,
    )
  end

  before { service_type.update!(name: "Respite Care", billable: false) }

  it "reads the finalized period snapshot for an occurrence inside it" do
    rules = described_class.new([finalized_period])
    occurrence = occurrence_at(Time.zone.local(2024, 3, 13, 9))

    expect(rules.billable?(occurrence)).to be(true)
    expect(rules.name(occurrence)).to eq("Respite")
  end

  it "reads live flags for an occurrence outside every finalized period" do
    rules = described_class.new([finalized_period])
    occurrence = occurrence_at(Time.zone.local(2024, 3, 19, 9))

    expect(rules.billable?(occurrence)).to be(false)
    expect(rules.name(occurrence)).to eq("Respite Care")
  end

  it "reads live flags when the finalized period has no rules snapshot" do
    finalized_period.config_snapshot = {}
    rules = described_class.new([finalized_period])
    occurrence = occurrence_at(Time.zone.local(2024, 3, 13, 9))

    expect(rules.billable?(occurrence)).to be(false)
    expect(rules.name(occurrence)).to eq("Respite Care")
  end

  it "loads only finalized periods that overlap the range" do
    Setting.payroll_period_type = Setting::PAY_PERIOD_TYPES[:weekly]
    Setting.payroll_period_day = "monday"
    finalized = PayPeriod.for_period_dates(Date.new(2024, 3, 11), Date.new(2024, 3, 17))
    finalized.update!(finalized_at: Time.current, config_snapshot: finalized_period.config_snapshot)
    PayPeriod.for_period_dates(Date.new(2024, 3, 18), Date.new(2024, 3, 24))

    rules = described_class.for_range(Time.zone.local(2024, 3, 1), Time.zone.local(2024, 3, 31).end_of_day)

    expect(rules.billable?(occurrence_at(Time.zone.local(2024, 3, 13, 9)))).to be(true)
    expect(rules.billable?(occurrence_at(Time.zone.local(2024, 3, 20, 9)))).to be(false)
  end
end
