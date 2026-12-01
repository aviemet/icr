require "rails_helper"

RSpec.describe Localization, type: :controller do
  controller(ApplicationController) do
    def index
      render plain: "locale=#{I18n.locale};zone=#{Time.zone.name}"
    end
  end

  before do
    routes.draw { get "index" => "anonymous#index" }
  end

  describe "locale handling" do
    it "sets locale from params" do
      user = create(:user)
      sign_in user

      get :index, params: { locale: "es" }
      expect(response.body).to include("locale=es")
      expect(I18n.locale).to eq(I18n.default_locale)
    end

    it "falls back to default locale for invalid locale" do
      user = create(:user)
      sign_in user

      get :index, params: { locale: "invalid" }
      expect(response.body).to include("locale=#{I18n.default_locale}")
      expect(I18n.locale).to eq(I18n.default_locale)
    end
  end

  describe "timezone handling" do
    it "uses user timezone" do
      user = create(:user, time_zone: "America/Los_Angeles")
      sign_in user

      get :index
      expect(response.body).to include("zone=America/Los_Angeles")
    end
  end
end
