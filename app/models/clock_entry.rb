# == Schema Information
#
# Table name: clock_entries
#
#  id                        :uuid             not null, primary key
#  clock_in_accuracy_m       :decimal(10, 2)
#  clock_in_distance_m       :decimal(10, 2)
#  clock_in_geofence_status  :string           default("unavailable"), not null
#  clock_in_lat              :decimal(10, 7)
#  clock_in_lng              :decimal(10, 7)
#  clock_in_recorded_at      :datetime
#  clock_in_source           :string           default("gps"), not null
#  clock_out_accuracy_m      :decimal(10, 2)
#  clock_out_distance_m      :decimal(10, 2)
#  clock_out_geofence_status :string
#  clock_out_lat             :decimal(10, 7)
#  clock_out_lng             :decimal(10, 7)
#  clock_out_recorded_at     :datetime
#  clock_out_source          :string
#  clocked_in_at             :datetime
#  clocked_out_at            :datetime
#  employee_note             :text
#  reconciled_ends_at        :datetime
#  reconciled_starts_at      :datetime
#  revision_reason_code      :string
#  status                    :string           default("clocked_in"), not null
#  variance_minutes          :integer
#  verified_at               :datetime
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  employee_id               :uuid             not null
#  shift_id                  :uuid             not null
#
# Indexes
#
#  index_clock_entries_on_employee_id                    (employee_id)
#  index_clock_entries_on_employee_id_and_clocked_in_at  (employee_id,clocked_in_at)
#  index_clock_entries_on_shift_id                       (shift_id) UNIQUE
#  index_clock_entries_on_status                         (status)
#
# Foreign Keys
#
#  fk_rails_...  (employee_id => employees.id)
#  fk_rails_...  (shift_id => shifts.id)
#
class ClockEntry < ApplicationRecord
  SOURCES = %w(gps offline_sync manual).freeze
  GEOFENCE_STATUSES = %w(in_range out_of_range unavailable).freeze
  STATUSES = %w(clocked_in completed needs_review verified).freeze

  resourcify

  belongs_to :shift
  belongs_to :employee

  validates :shift_id, uniqueness: true
  validates :clock_in_source, inclusion: { in: SOURCES }
  validates :clock_out_source, inclusion: { in: SOURCES }, allow_nil: true
  validates :clock_in_geofence_status, inclusion: { in: GEOFENCE_STATUSES }
  validates :clock_out_geofence_status, inclusion: { in: GEOFENCE_STATUSES }, allow_nil: true
  validates :status, inclusion: { in: STATUSES }
  validate :clocked_out_after_clocked_in
  validate :reconciled_ends_after_reconciled_starts

  scope :needs_review, -> { where(status: "needs_review") }
  scope :open_clock, -> { where(status: "clocked_in") }
  scope :review_queue, -> { where(status: %w(needs_review clocked_in)).order(clocked_in_at: :desc) }

  def effective_starts_at
    reconciled_starts_at || clocked_in_at
  end

  def effective_ends_at
    reconciled_ends_at || clocked_out_at
  end

  def complete_interval?
    effective_starts_at.present? && effective_ends_at.present? && effective_ends_at > effective_starts_at
  end

  def clocked_in?
    status == "clocked_in"
  end

  def needs_review?
    status == "needs_review"
  end

  def verified?
    status == "verified"
  end

  def geofence_flagged?
    clock_in_geofence_status != "in_range" ||
      (clock_out_geofence_status.present? && clock_out_geofence_status != "in_range")
  end

  private

  def clocked_out_after_clocked_in
    return if clocked_in_at.blank? || clocked_out_at.blank?
    return if clocked_out_at > clocked_in_at

    errors.add(:clocked_out_at, "must be after clock-in time")
  end

  def reconciled_ends_after_reconciled_starts
    return if reconciled_starts_at.blank? || reconciled_ends_at.blank?
    return if reconciled_ends_at > reconciled_starts_at

    errors.add(:reconciled_ends_at, "must be after reconciled start time")
  end
end
