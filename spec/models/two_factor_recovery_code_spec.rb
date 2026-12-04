# frozen_string_literal: true

require "rails_helper"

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
RSpec.describe TwoFactorRecoveryCode do
  let(:user) { create(:user) }

  describe ".generate_for!" do
    it "returns raw codes and stores only their digests" do
      codes = described_class.generate_for!(user, count: 3)

      expect(codes.length).to eq(3)
      expect(described_class.where(user: user).pluck(:code_digest)).to match_array(codes.map { |code| described_class.digest(code) })
    end

    it "replaces the previous set" do
      old_codes = described_class.generate_for!(user, count: 2)
      described_class.generate_for!(user, count: 2)

      expect(described_class.consume!(user, old_codes.first)).to be(false)
      expect(described_class.where(user: user).count).to eq(2)
    end
  end

  describe ".consume!" do
    it "accepts a code once and ignores case" do
      code = described_class.generate_for!(user, count: 1).first

      expect(described_class.consume!(user, code.upcase)).to be(true)
      expect(described_class.consume!(user, code)).to be(false)
      expect(user.two_factor_recovery_codes.unused).to be_empty
    end

    it "rejects a code that belongs to another user" do
      code = described_class.generate_for!(create(:user), count: 1).first

      expect(described_class.consume!(user, code)).to be(false)
    end
  end
end
