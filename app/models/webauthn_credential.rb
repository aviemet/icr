# frozen_string_literal: true

# == Schema Information
#
# Table name: webauthn_credentials
#
#  id                 :uuid             not null, primary key
#  authenticator_type :string           not null
#  nickname           :string           not null
#  public_key         :text             not null
#  sign_count         :bigint           default(0), not null
#  usage              :string           not null
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  external_id        :string           not null
#  user_id            :uuid             not null
#
# Indexes
#
#  index_webauthn_credentials_on_external_id        (external_id) UNIQUE
#  index_webauthn_credentials_on_user_id            (user_id)
#  index_webauthn_credentials_on_user_id_and_usage  (user_id,usage)
#
# Foreign Keys
#
#  fk_rails_...  (user_id => users.id)
#
class WebauthnCredential < ApplicationRecord
  AUTHENTICATOR_TYPES = %w[platform cross_platform].freeze
  USAGES = %w[primary second_factor].freeze

  belongs_to :user

  validates :external_id, presence: true, uniqueness: true
  validates :public_key, presence: true
  validates :nickname, presence: true
  validates :authenticator_type, presence: true, inclusion: { in: AUTHENTICATOR_TYPES }
  validates :usage, presence: true, inclusion: { in: USAGES }
  validates :sign_count, numericality: { greater_than_or_equal_to: 0 }

  scope :primary, -> { where(usage: "primary") }
  scope :second_factor, -> { where(usage: "second_factor") }
end
