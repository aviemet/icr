require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::Locales", type: :request do
  login_user(:admin)

  describe "GET /api/options/locales/currencies" do
    it "returns currencies" do
      get api_currencies_url
      expect(response).to be_successful
      expect(response.parsed_body).not_to be_empty
    end
  end

  describe "GET /api/options/locales/timezones" do
    it "returns timezones" do
      get api_timezones_url
      expect(response).to be_successful
      expect(response.parsed_body).not_to be_empty
    end
  end

  describe "GET /api/options/locales/languages" do
    it "returns languages" do
      get api_languages_url
      expect(response).to be_successful
      expect(response.parsed_body).to include(a_hash_including("value" => "en"))
    end
  end

  describe "GET /api/options/locales/pay_periods" do
    it "returns pay periods" do
      get api_pay_periods_url
      expect(response).to be_successful
      expect(response.parsed_body).not_to be_empty
    end
  end
end
