# frozen_string_literal: true

require "rails_helper"

RSpec.describe DeviceLabel do
  {
    "Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/120.0 Safari/537.36 Edg/120.0" => "Edge on Windows",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36" => "Chrome on Linux",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) Gecko/20100101 Firefox/121.0" => "Firefox on macOS",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Safari/604.1" => "Safari on iOS",
    "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120.0 Mobile Safari/537.36" => "Chrome on Android",
    "curl/8.0" => "Browser on Unknown OS",
  }.each do |user_agent, label|
    it "labels #{label}" do
      expect(described_class.from_user_agent(user_agent)).to eq(label)
    end
  end

  it "labels a missing user agent as an unknown device" do
    expect(described_class.from_user_agent(nil)).to eq("Unknown device")
    expect(described_class.from_user_agent("")).to eq("Unknown device")
  end
end
