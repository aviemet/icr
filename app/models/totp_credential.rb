# frozen_string_literal: true

# == Schema Information
#
# Table name: totp_credentials
#
#  id                :uuid             not null, primary key
#  confirmed_at      :datetime
#  last_used_at      :datetime
#  secret_ciphertext :text             not null
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  user_id           :uuid             not null
#
# Indexes
#
#  index_totp_credentials_on_user_id  (user_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class TotpCredential < ApplicationRecord
  belongs_to :user

  validates :secret_ciphertext, presence: true
  validates :user_id, uniqueness: true

  scope :confirmed, -> { where.not(confirmed_at: nil) }

  def secret
    Auth::SecretBox.decrypt(secret_ciphertext)
  end

  def secret=(value)
    self.secret_ciphertext = Auth::SecretBox.encrypt(value)
  end

  def confirmed?
    confirmed_at.present?
  end

  def provisioning_uri(account_name:, issuer:)
    ROTP::TOTP.new(secret, issuer: issuer).provisioning_uri(account_name)
  end

  def valid_code?(code)
    return false if code.blank?

    totp = ROTP::TOTP.new(secret)
    at = totp.verify(code.to_s, drift_behind: 1, drift_ahead: 1)
    return false if at.blank?

    update!(last_used_at: Time.current) if confirmed?
    true
  end
end
