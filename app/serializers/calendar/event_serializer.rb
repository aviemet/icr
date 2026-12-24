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
class Calendar::EventSerializer < ApplicationSerializer
  object_as :calendar_event, model: "Calendar::Event"

  attributes(
    :name,
    :parent_id,
    :created_at,
    :updated_at,
    :starts_at,
    :ends_at,
    :all_day,
    :notes,
  )

  has_many :recurring_patterns, serializer: Calendar::RecurringPatternSerializer
  has_many :event_exceptions, serializer: Calendar::EventExceptionSerializer
  belongs_to :category, serializer: CategorySerializer, optional: true
  has_one :shift, serializer: ShiftSerializer
  has_many :event_participants, serializer: EventParticipantSerializer
end
