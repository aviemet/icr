# frozen_string_literal: true

# == Schema Information
#
# Table name: shift_occurrence_overrides
#
#  id                   :uuid             not null, primary key
#  ihss                 :boolean
#  ihss_hours           :decimal(6, 2)
#  mileage              :decimal(8, 2)
#  occurrence_starts_at :datetime         not null
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  service_type_id      :uuid
#  shift_id             :uuid             not null
#
# Indexes
#
#  index_shift_occurrence_overrides_on_service_type_id  (service_type_id)
#  index_shift_occurrence_overrides_on_shift_id         (shift_id)
#  index_shift_occurrence_overrides_uniqueness          (shift_id,occurrence_starts_at) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (service_type_id => service_types.id)
#  fk_rails_...  (shift_id => shifts.id)
#
class ShiftOccurrenceOverride < ApplicationRecord
  belongs_to :shift
  belongs_to :service_type, optional: true

  attr_accessor :occurrence_duration_hours

  validates :occurrence_starts_at, presence: true
  validates :occurrence_starts_at, uniqueness: { scope: :shift_id }
  validates :ihss_hours, numericality: { greater_than: 0 }, allow_nil: true
  validates :mileage, numericality: { greater_than_or_equal_to: 0 }, allow_nil: true
  validate :ihss_hours_within_occurrence

  def self.normalize_occurrence_starts_at(value)
    ShiftOccurrenceApproval.normalize_occurrence_starts_at(value)
  end

  def self.lookup_key(shift_id, occurrence_starts_at)
    [
      shift_id.to_s,
      normalize_occurrence_starts_at(occurrence_starts_at).iso8601(3),
    ]
  end

  def self.set_ihss!(shift:, occurrence_starts_at:, ihss:, ihss_hours: nil, occurrence_duration_hours: nil)
    slot = normalize_occurrence_starts_at(occurrence_starts_at)
    row = find_or_initialize_by(shift_id: shift.id, occurrence_starts_at: slot)
    row.ihss = ActiveModel::Type::Boolean.new.cast(ihss)
    row.ihss_hours = row.ihss == true ? ihss_hours.presence : nil
    row.occurrence_duration_hours = occurrence_duration_hours
    prune_or_save!(row)
  end

  def self.set_service_type!(shift:, occurrence_starts_at:, service_type:)
    slot = normalize_occurrence_starts_at(occurrence_starts_at)
    row = find_or_initialize_by(shift_id: shift.id, occurrence_starts_at: slot)
    row.service_type = service_type
    prune_or_save!(row)
  end

  def self.set_mileage!(shift:, occurrence_starts_at:, mileage:)
    slot = normalize_occurrence_starts_at(occurrence_starts_at)
    row = find_or_initialize_by(shift_id: shift.id, occurrence_starts_at: slot)
    row.mileage = normalize_mileage(mileage)
    prune_or_save!(row)
  end

  def self.map_for_shift_ids(shift_ids)
    where(shift_id: shift_ids).includes(:service_type).index_by do |row|
      lookup_key(row.shift_id, row.occurrence_starts_at)
    end
  end

  def self.normalize_mileage(value)
    return if value.nil?
    return if value.is_a?(String) && value.strip.empty?

    value.to_d
  end
  private_class_method :normalize_mileage

  def self.prune_or_save!(row)
    if row.ihss.nil? && row.service_type_id.nil? && row.mileage.nil?
      row.destroy! if row.persisted?
      return row
    end

    row.save!
    row
  end
  private_class_method :prune_or_save!

  private

  def ihss_hours_within_occurrence
    return if ihss_hours.blank? || occurrence_duration_hours.blank?
    return if ihss_hours.to_f <= occurrence_duration_hours.to_f.round(2)

    errors.add(:ihss_hours, :less_than_or_equal_to, count: occurrence_duration_hours.to_f.round(2))
  end
end
