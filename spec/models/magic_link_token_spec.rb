# frozen_string_literal: true

require "rails_helper"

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
RSpec.describe MagicLinkToken do
  def request_double
    instance_double(ActionDispatch::Request, remote_ip: "127.0.0.1", user_agent: "RSpec")
  end

  it "issues a usable token and consumes it once" do
    user = create(:user)
    raw = described_class.issue!(user: user, request: request_double)

    first = described_class.consume!(raw)
    second = described_class.consume!(raw)

    expect(first).to be_present
    expect(second).to be_nil
  end

  it "rejects expired tokens" do
    user = create(:user)
    raw = described_class.issue!(user: user, request: request_double)
    described_class.find_by!(token_digest: described_class.digest(raw)).update!(expires_at: 1.minute.ago)

    expect(described_class.consume!(raw)).to be_nil
  end
end
