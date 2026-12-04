require "rails_helper"

# == Schema Information
#
# Table name: on_call_periods
#
#  id          :uuid             not null, primary key
#  ends_at     :datetime         not null
#  phone       :string
#  source      :string           not null
#  starts_at   :datetime         not null
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  employee_id :uuid             not null
#  override_id :uuid
#
# Indexes
#
#  index_on_call_periods_on_employee_id                (employee_id)
#  index_on_call_periods_on_override_id                (override_id)
#  index_on_call_periods_on_source_and_span            (source,starts_at,ends_at)
#  index_on_call_periods_on_starts_at_rotation_unique  (starts_at) UNIQUE WHERE ((source)::text = 'rotation'::text)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (override_id => on_call_overrides.id) ON DELETE => cascade
#
RSpec.describe OnCall::Period do
  let(:job_title) { create(:job_title) }
  let(:alpha) { create_on_call_employee(last_name: "Alpha", job_title: job_title) }
  let(:bravo) { create_on_call_employee(last_name: "Bravo", job_title: job_title) }

  before { enable_on_call!(job_title: job_title, starts_on: "2026-11-30", duration: 7)
           described_class.create!(
                 source: described_class::SOURCE_ROTATION, employee: alpha,
                 starts_at: pacific_time(2026, 12, 7), ends_at: pacific_time(2026, 12, 14),
               )
  }

  def build_period(employee:, starts_at:, ends_at:, source: described_class::SOURCE_ROTATION)
    described_class.new(source: source, employee: employee, starts_at: starts_at, ends_at: ends_at)
  end

  it "rejects a span that overlaps another shift and names it" do
    period = build_period(employee: bravo, starts_at: pacific_time(2026, 12, 13), ends_at: pacific_time(2026, 12, 15))

    expect(period).not_to be_valid
    expect(period.errors[:ends_at].first).to include("Pat Alpha 12/7 - 12/14")
  end

  it "accepts shifts that touch end to start" do
    period = build_period(employee: bravo, starts_at: pacific_time(2026, 12, 14), ends_at: pacific_time(2026, 12, 21))

    expect(period).to be_valid
  end

  it "accepts a shift after a gap" do
    period = build_period(employee: bravo, starts_at: pacific_time(2026, 12, 20), ends_at: pacific_time(2026, 12, 21))

    expect(period).to be_valid
  end

  it "answers holder_at with the single covering shift" do
    expect(described_class.holder_at(pacific_time(2026, 12, 10))&.employee).to eq(alpha)
    expect(described_class.holder_at(pacific_time(2026, 12, 14))).to be_nil
  end
end
