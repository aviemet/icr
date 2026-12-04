# frozen_string_literal: true

require "rails_helper"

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
RSpec.describe TotpCredential do
  let(:user) { create(:user) }
  let(:secret) { ROTP::Base32.random }

  def build_credential(confirmed:)
    credential = described_class.new(user: user)
    credential.secret = secret
    credential.confirmed_at = Time.current if confirmed
    credential.save!
    credential
  end

  it "encrypts the secret at rest and decrypts it on read" do
    credential = build_credential(confirmed: false)

    expect(credential.secret_ciphertext).not_to include(secret)
    expect(credential.reload.secret).to eq(secret)
  end

  describe "#valid_code?" do
    it "accepts the current code and records use for a confirmed credential" do
      credential = build_credential(confirmed: true)

      expect(credential.valid_code?(ROTP::TOTP.new(secret).now)).to be(true)
      expect(credential.reload.last_used_at).to be_present
    end

    it "accepts the code without recording use while enrollment is pending" do
      credential = build_credential(confirmed: false)

      expect(credential.valid_code?(ROTP::TOTP.new(secret).now)).to be(true)
      expect(credential.reload.last_used_at).to be_nil
    end

    it "rejects wrong and blank codes" do
      credential = build_credential(confirmed: true)

      expect(credential.valid_code?("000000")).to be(false)
      expect(credential.valid_code?("")).to be(false)
      expect(credential.valid_code?(nil)).to be(false)
    end
  end

  describe "#provisioning_uri" do
    it "names the issuer and account" do
      uri = build_credential(confirmed: false).provisioning_uri(account_name: "a@example.com", issuer: "Acme")

      expect(uri).to start_with("otpauth://totp/Acme:a%40example.com")
      expect(uri).to include("issuer=Acme")
    end
  end
end
