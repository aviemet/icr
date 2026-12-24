# == Schema Information
#
# Table name: calendar_events
#
#  id          :uuid             not null, primary key
#  all_day     :boolean          default(FALSE), not null
#  ends_at     :datetime
#  name        :string
#  notes       :text
#  starts_at   :datetime
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  category_id :uuid             not null
#  parent_id   :uuid
#
# Indexes
#
#  index_calendar_events_on_category_id            (category_id)
#  index_calendar_events_on_parent_id              (parent_id)
#  index_calendar_events_on_starts_at_and_ends_at  (starts_at,ends_at)
#
# Foreign Keys
#
#  fk_rails_...  (category_id => categories.id)
#  fk_rails_...  (parent_id => calendar_events.id)
#

FactoryBot.define do
  sequence :start_time do |n|
    now = Time.current
    start_time = now.advance(hours: (n * 2) % 24)
    start_time.change(hour: ((n * 2) + 8) % 24)
  end

  sequence :end_time do |n|
    now = Time.current
    start_time = now.advance(hours: (n * 2) % 24)
    start_time = start_time.change(hour: ((n * 2) + 8) % 24)
    start_time.advance(hours: 2)
  end

  factory :calendar_event, class: "Calendar::Event" do
    category_id { Category.type("Calendar::Event").find_or_create_by!(name: "Other") { |c| c.system = true }.id }
    name { Faker::Company.bs }
    starts_at { generate(:start_time) }
    ends_at { generate(:end_time) }

    shift { nil }
  end

end
