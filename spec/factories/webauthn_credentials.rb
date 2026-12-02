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
FactoryBot.define do
  factory :webauthn_credential do
    user
    external_id { SecureRandom.base64(32) }
    public_key { SecureRandom.hex(64) }
    sign_count { 0 }
    nickname { "Passkey" }
    authenticator_type { "platform" }
    usage { "primary" }
  end
end
