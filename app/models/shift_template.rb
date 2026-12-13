# == Schema Information
#
# Table name: shift_templates
#
#  id           :uuid             not null, primary key
#  name         :string
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  client_id    :uuid
#  household_id :uuid
#
# Indexes
#
#  index_shift_templates_on_client_id     (client_id)
#  index_shift_templates_on_household_id  (household_id)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (household_id => households.id)
#
class ShiftTemplate < ApplicationRecord
  resourcify

  belongs_to :client, optional: true
  belongs_to :household, optional: true

  has_many :shift_template_entries, dependent: :destroy

  validates :name, presence: true
  validate :exactly_one_owner

  accepts_nested_attributes_for :shift_template_entries, allow_destroy: true

  scope :includes_associated, -> {
    includes(:shift_template_entries, shift_template_entries: [:employee, :service_type, :clients])
  }

  def covered_clients
    if household
      household.clients
    elsif client
      [client]
    else
      []
    end
  end

  def duplicate
    new_template = self.dup
    new_template.name = "#{name} (Copy)"

    return false unless new_template.save

    shift_template_entries.each do |entry|
      new_entry = entry.dup
      new_entry.shift_template = new_template
      new_entry.client_ids = entry.client_ids
      new_entry.save
    end

    new_template
  end

  def check_conflicts
    entries = shift_template_entries.reject(&:marked_for_destruction?)
    conflicts = []
    entries.combination(2).each do |entry1, entry2|
      next unless shared_clients?(entry1, entry2)

      conflicts << [entry1, entry2] if entries_overlap?(entry1, entry2)
    end
    conflicts
  end

  private

  def exactly_one_owner
    return if client_id.present? ^ household_id.present?

    errors.add(:base, "must belong to one client or one household")
  end

  def shared_clients?(entry1, entry2)
    first_ids = entry_client_ids(entry1)
    second_ids = entry_client_ids(entry2)
    return true if first_ids.empty? || second_ids.empty?

    first_ids.intersect?(second_ids)
  end

  def entry_client_ids(entry)
    ids = entry.client_ids.presence || entry.clients.map(&:id)
    Array(ids).map(&:to_s)
  end

  def entries_overlap?(entry1, entry2)
    week_intervals(entry1).any? do |first|
      week_intervals(entry2).any? do |second|
        first[0] < second[1] && first[1] > second[0]
      end
    end
  end

  def week_intervals(entry)
    week_start = Setting.first_day_of_week.to_i
    day_offset = (entry.day_of_week - week_start) % 7
    start_seconds = (day_offset * 1.day.to_i) + entry.starts_at.seconds_since_midnight
    end_seconds = (day_offset * 1.day.to_i) + entry.ends_at.seconds_since_midnight
    end_seconds += 1.day.to_i if entry.overnight?
    week_seconds = 7.days.to_i

    if end_seconds > week_seconds
      [[start_seconds, week_seconds], [0, end_seconds - week_seconds]]
    else
      [[start_seconds, end_seconds]]
    end
  end
end
