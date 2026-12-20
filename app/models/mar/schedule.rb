# == Schema Information
#
# Table name: mar_schedules
#
#  id                    :uuid             not null, primary key
#  days_of_week          :integer          is an Array
#  ends_on               :date
#  starts_on             :date             not null
#  times_of_day          :string           default([]), not null, is an Array
#  window_after_minutes  :integer          not null
#  window_before_minutes :integer          not null
#  created_at            :datetime         not null
#  updated_at            :datetime         not null
#  prescription_id       :uuid             not null
#
# Indexes
#
#  index_mar_schedules_on_prescription_id  (prescription_id)
#
# Foreign Keys
#
#  fk_rails_...  (prescription_id => prescriptions.id)
#
class Mar::Schedule < ApplicationRecord
  TIME_FORMAT = /\A([01]\d|2[0-3]):[0-5]\d\z/

  belongs_to :prescription, inverse_of: :mar_schedules
  has_many :doses, class_name: "Mar::Dose", inverse_of: :schedule, dependent: :restrict_with_error

  validates :starts_on, presence: true
  validates :window_before_minutes, :window_after_minutes,
    numericality: { only_integer: true, greater_than_or_equal_to: 0, less_than_or_equal_to: 720 }
  validate :times_of_day_valid
  validate :days_of_week_valid
  validate :ends_on_after_starts_on

  before_validation :normalize_times

  scope :effective_on, ->(date) {
    where(starts_on: ..date).where("mar_schedules.ends_on IS NULL OR mar_schedules.ends_on >= ?", date)
  }

  def covers?(date)
    return false if date < starts_on
    return false if ends_on.present? && date > ends_on

    days_of_week.blank? || days_of_week.include?(date.wday)
  end

  def due_times_on(date, zone = Mar.time_zone)
    return [] unless covers?(date)

    times_of_day.map { |clock|
      hour, minute = clock.split(":").map(&:to_i)
      zone.local(date.year, date.month, date.day, hour, minute)
    }
  end

  private

  def normalize_times
    self.times_of_day = Array(times_of_day).compact_blank.map { |value| value.to_s[0, 5] }.uniq.sort
    self.days_of_week = days_of_week.presence && Array(days_of_week).compact_blank.map(&:to_i).uniq.sort
  end

  def times_of_day_valid
    if times_of_day.blank?
      errors.add(:times_of_day, :blank)
    elsif times_of_day.any? { |value| !TIME_FORMAT.match?(value) }
      errors.add(:times_of_day, :invalid)
    end
  end

  def days_of_week_valid
    return if days_of_week.blank?
    return if days_of_week.all? { |day| (0..6).cover?(day) }

    errors.add(:days_of_week, :invalid)
  end

  def ends_on_after_starts_on
    return if ends_on.blank? || starts_on.blank?
    return if ends_on >= starts_on - 1

    errors.add(:ends_on, :invalid)
  end
end
