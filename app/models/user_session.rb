# frozen_string_literal: true

# == Schema Information
#
# Table name: user_sessions
#
#  id             :uuid             not null, primary key
#  device_label   :string
#  ip             :string
#  last_seen_at   :datetime         not null
#  revoked_at     :datetime
#  revoked_reason :string
#  token_digest   :string           not null
#  user_agent     :string
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  user_id        :uuid             not null
#
# Indexes
#
#  index_user_sessions_on_token_digest            (token_digest) UNIQUE
#  index_user_sessions_on_user_id                 (user_id)
#  index_user_sessions_on_user_id_and_revoked_at  (user_id,revoked_at)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class UserSession < ApplicationRecord
  belongs_to :user
  has_many :authentication_events, dependent: :nullify

  scope :active, -> { where(revoked_at: nil) }
  scope :revoked, -> { where.not(revoked_at: nil) }

  validates :token_digest, presence: true, uniqueness: true
  validates :last_seen_at, presence: true

  def self.digest(raw_token)
    Digest::SHA256.hexdigest(raw_token.to_s)
  end

  def self.find_active_by_raw_token(raw_token)
    return if raw_token.blank?

    active.find_by(token_digest: digest(raw_token))
  end

  def self.start!(user:, request:, device_label: nil)
    raw_token = SecureRandom.urlsafe_base64(32)
    record = create!(
      user: user,
      token_digest: digest(raw_token),
      ip: request.remote_ip,
      user_agent: request.user_agent.to_s.truncate(512),
      device_label: device_label.presence || DeviceLabel.from_user_agent(request.user_agent),
      last_seen_at: Time.current,
    )
    [record, raw_token]
  end

  def active?
    revoked_at.blank?
  end

  def revoke!(reason: "revoked")
    return self if revoked_at.present?

    update!(revoked_at: Time.current, revoked_reason: reason)
  end

  def touch_seen!(at: Time.current)
    return unless active?
    return if last_seen_at.present? && last_seen_at > 5.minutes.ago

    update_columns(last_seen_at: at) # rubocop:disable Rails/SkipsModelValidations
  end
end
