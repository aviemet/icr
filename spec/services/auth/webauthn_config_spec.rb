# frozen_string_literal: true

require "rails_helper"

RSpec.describe Auth::WebauthnConfig do
  def stub_env(app_host: nil, port: nil)
    allow(ENV).to receive(:fetch).and_call_original
    allow(ENV).to receive(:fetch).with("APP_HOST", nil).and_return(app_host)
    allow(ENV).to receive(:fetch).with("PORT", nil).and_return(port)
  end

  before do
    allow(Rails.application.routes).to receive(:default_url_options).and_return({})
  end

  describe ".origin" do
    it "uses a full URL host unchanged" do
      stub_env(app_host: "https://icr.example.com")

      expect(described_class.origin).to eq("https://icr.example.com")
    end

    it "adds the port outside production-like environments" do
      stub_env(app_host: "icr.test", port: "3000")

      expect(described_class.origin).to eq("http://icr.test:3000")
    end

    it "falls back to localhost" do
      stub_env

      expect(described_class.origin).to eq("http://localhost")
    end

    it "uses https and omits the port outside local environments" do
      stub_env(app_host: "icr.example.com", port: "3000")
      allow(Rails.env).to receive(:local?).and_return(false)

      expect(described_class.origin).to eq("https://icr.example.com")
    end
  end

  describe ".rp_id" do
    it "is the bare host of the origin" do
      stub_env(app_host: "icr.test", port: "3000")

      expect(described_class.rp_id).to eq("icr.test")
    end
  end

  describe ".relying_party" do
    it "is bound to the origin and the company name" do
      stub_env(app_host: "https://icr.example.com")
      Setting.company_name = "Acme Care"

      relying_party = described_class.relying_party

      expect(relying_party.allowed_origins).to eq(["https://icr.example.com"])
      expect(relying_party.id).to eq("icr.example.com")
      expect(relying_party.name).to eq("Acme Care")
    end
  end
end
