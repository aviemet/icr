# == Schema Information
#
# Table name: pay_periods
#
#  id              :uuid             not null, primary key
#  approved_at     :datetime
#  config_snapshot :jsonb
#  ends_at         :datetime
#  finalized_at    :datetime
#  period_type     :integer
#  slug            :string           not null
#  starts_at       :datetime
#  status          :integer
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#
# Indexes
#
#  index_pay_periods_on_slug                   (slug) UNIQUE
#  index_pay_periods_on_starts_at_and_ends_at  (starts_at,ends_at) UNIQUE
#
FactoryBot.define do
  sequence :pay_period_starts_at do |n|
    (Date.current + (n * 14).days).in_time_zone.beginning_of_day
  end

  factory :pay_period do
    starts_at { generate(:pay_period_starts_at) }
    ends_at { (starts_at.to_date + 13.days).in_time_zone.end_of_day }
    status { :open }
    approved_at { nil }
    period_type { :semi_monthly }
    config_snapshot { {} }
    finalized_at { nil }
  end
end
