# == Schema Information
#
# Table name: shift_notes
#
#  id               :uuid             not null, primary key
#  body             :text
#  client_response  :text
#  concern_reported :boolean          default(FALSE), not null
#  follow_up_notes  :text
#  status           :string           default("draft"), not null
#  submitted_at     :datetime
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  client_id        :uuid
#  shift_id         :uuid             not null
#
# Indexes
#
#  index_shift_notes_on_client_id                (client_id)
#  index_shift_notes_on_shift_id                 (shift_id)
#  index_shift_notes_on_shift_id_and_client_id   (shift_id,client_id) UNIQUE
#  index_shift_notes_on_shift_id_without_client  (shift_id) UNIQUE WHERE (client_id IS NULL)
#  index_shift_notes_on_status                   (status)
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#  fk_rails_...  (shift_id => shifts.id)
#
class ShiftNote < ApplicationRecord
  encrypts :body, :client_response, :follow_up_notes

  STATUSES = %w[draft submitted].freeze

  attr_accessor :attestation

  belongs_to :shift, inverse_of: :shift_notes
  belongs_to :client, optional: true

  validates :client_id, uniqueness: { scope: :shift_id }
  validates :status, presence: true, inclusion: { in: STATUSES }
  validates :body, presence: true, if: :submitted?
  validates :client_response, presence: true, if: :submitted?
  validates :follow_up_notes, presence: true, if: -> { submitted? && concern_reported? }
  validates :attestation, acceptance: { accept: [true, "true", "1", 1], allow_nil: false }, if: :attestation_required_for_submission?
  validate :client_covered_by_shift
  validate :client_present_for_client_shift, on: :create

  before_save :stamp_submitted_at

  def draft?
    status == "draft"
  end

  def submitted?
    status == "submitted"
  end

  def shared_legacy?
    client_id.nil? && shift_client_ids.any?
  end

  def submission_deadline
    return if shift&.ends_at.blank?

    shift.ends_at.in_time_zone(Mar.time_zone).to_date.next_day.in_time_zone(Mar.time_zone).end_of_day
  end

  def submitted_late?
    return false unless submitted? && submitted_at.present?

    deadline = submission_deadline
    deadline.present? && submitted_at > deadline
  end

  private

  def submitting?
    submitted? && (new_record? || will_save_change_to_status?)
  end

  def attestation_required_for_submission?
    submitting? && Setting.service_note_attestation_required
  end

  def shift_client_ids
    shift&.calendar_event&.clients&.map(&:id) || []
  end

  def client_covered_by_shift
    return if client_id.blank?
    return if shift_client_ids.include?(client_id)

    errors.add(:client_id, :not_on_shift)
  end

  def client_present_for_client_shift
    return if client_id.present?
    return if shift_client_ids.empty?

    errors.add(:client_id, :blank)
  end

  def stamp_submitted_at
    if submitted?
      self.submitted_at ||= Time.current
    else
      self.submitted_at = nil
    end
  end
end
