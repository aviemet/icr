# frozen_string_literal: true

# == Schema Information
#
# Table name: magic_link_tokens
#
#  id           :uuid             not null, primary key
#  consumed_at  :datetime
#  expires_at   :datetime         not null
#  ip           :string
#  token_digest :string           not null
#  user_agent   :string
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  user_id      :uuid             not null
#
# Indexes
#
#  index_magic_link_tokens_on_token_digest  (token_digest) UNIQUE
#  index_magic_link_tokens_on_user_id       (user_id)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class MagicLinkToken < ApplicationRecord
  TTL = 15.minutes

  belongs_to :user

  validates :token_digest, presence: true, uniqueness: true
  validates :expires_at, presence: true

  scope :usable, -> { where(consumed_at: nil).where("expires_at > ?", Time.current) }

  def self.digest(raw_token)
    Digest::SHA256.hexdigest(raw_token.to_s)
  end

  def self.issue!(user:, request:)
    raw = SecureRandom.urlsafe_base64(32)
    create!(
      user: user,
      token_digest: digest(raw),
      expires_at: TTL.from_now,
      ip: request.remote_ip,
      user_agent: request.user_agent.to_s.truncate(512),
    )
    raw
  end

  def self.consume!(raw_token)
    record = usable.find_by(token_digest: digest(raw_token))
    return if record.blank?

    record.update!(consumed_at: Time.current)
    record
  end

  def usable?
    consumed_at.blank? && expires_at.future?
  end
end
