# frozen_string_literal: true

# == Schema Information
#
# Table name: two_factor_recovery_codes
#
#  id          :uuid             not null, primary key
#  code_digest :string           not null
#  consumed_at :datetime
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  user_id     :uuid             not null
#
# Indexes
#
#  index_two_factor_recovery_codes_on_user_id                  (user_id)
#  index_two_factor_recovery_codes_on_user_id_and_consumed_at  (user_id,consumed_at)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class TwoFactorRecoveryCode < ApplicationRecord
  belongs_to :user

  validates :code_digest, presence: true

  scope :unused, -> { where(consumed_at: nil) }

  def self.digest(raw_code)
    Digest::SHA256.hexdigest(raw_code.to_s.downcase)
  end

  def self.generate_for!(user, count: 10)
    transaction do
      user.two_factor_recovery_codes.delete_all
      Array.new(count) {
        raw = SecureRandom.alphanumeric(10).downcase
        create!(user: user, code_digest: digest(raw))
        raw
      }
    end
  end

  def self.consume!(user, raw_code) # rubocop:disable Naming/PredicateMethod
    code = user.two_factor_recovery_codes.unused.find_by(code_digest: digest(raw_code))
    return false if code.blank?

    code.update!(consumed_at: Time.current)
    true
  end
end
