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
class OnCall::Period < ApplicationRecord
  self.table_name = "on_call_periods"

  SOURCE_ROTATION = "rotation".freeze
  SOURCE_OVERRIDE = "override".freeze
  SOURCES = [SOURCE_ROTATION, SOURCE_OVERRIDE].freeze

  belongs_to :employee, class_name: "Employee"
  belongs_to :override, class_name: "OnCall::Override", optional: true, inverse_of: :period

  has_many :log_entries, class_name: "OnCall::LogEntry", foreign_key: :on_call_period_id,
    inverse_of: :on_call_period, dependent: :restrict_with_exception

  validates :source, inclusion: { in: SOURCES }
  validates :starts_at, :ends_at, presence: true
  validates :override, presence: true, if: :override_source?
  validate :ends_after_starts
  validate :no_overlap

  scope :rotation_source, -> { where(source: SOURCE_ROTATION) }
  scope :override_source, -> { where(source: SOURCE_OVERRIDE) }
  scope :covering, ->(time) { where("starts_at <= ? AND ends_at > ?", time, time) }
  scope :overlapping, ->(range_start, range_end) { where("starts_at < ? AND ends_at > ?", range_end, range_start) }
  scope :starting_at_or_after, ->(time) { where(starts_at: time..) }

  def self.holder_at(time)
    covering(time).first
  end

  def override_source?
    source == SOURCE_OVERRIDE
  end

  private

  def ends_after_starts
    return if starts_at.blank? || ends_at.blank?
    return if ends_at > starts_at

    errors.add(:ends_at, "must be after the start")
  end

  def no_overlap
    return if starts_at.blank? || ends_at.blank? || ends_at <= starts_at

    neighbor = self.class.where.not(id: id).overlapping(starts_at, ends_at).includes(employee: :person).order(:starts_at).first
    return if neighbor.nil?

    field = !new_record? && will_save_change_to_starts_at? && !will_save_change_to_ends_at? ? :starts_at : :ends_at
    zone = OnCall::Schedule.new.time_zone
    span = [neighbor.starts_at, neighbor.ends_at].map { |time| time.in_time_zone(zone).strftime("%-m/%-d") }.join(" - ")
    errors.add(field, "overlaps #{neighbor.employee&.person&.name} #{span}. Shorten that shift first")
  end
end
