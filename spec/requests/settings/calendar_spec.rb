require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::Calendars", type: :request do
  login_user(:admin)

  describe "GET /show" do
    it "renders a successful response" do
      get settings_calendar_url
      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Calendar"
    end
  end

  describe "GET /settings/calendar/service_types" do
    it "renders a successful response" do
      get settings_service_types_url
      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Calendar/ServiceTypes"
    end
  end

  describe "PATCH /update" do
    before do
      Setting.first_day_of_week = 0
      Setting.calendar_layout_style = "split"
      Setting.show_open_shifts = true
    end

    it "persists every submitted setting" do
      patch settings_calendar_url, params: { settings: { first_day_of_week: 1, calendar_split_events_show_original_times: true, show_open_shifts: false } }

      expect(response).to redirect_to(settings_calendar_path)
      expect(Setting.first_day_of_week).to eq(1)
      expect(Setting.calendar_split_events_show_original_times).to be(true)
      expect(Setting.show_open_shifts).to be(false)
    end

    it "returns to the page that submitted the settings" do
      patch settings_calendar_url,
        params: { settings: { open_shift_border_left_color: "#112233", open_shift_bar_left_color: "" } },
        headers: { "HTTP_REFERER" => settings_service_types_url }

      expect(response).to redirect_to(settings_service_types_url)
      expect(Setting.open_shift_border_left_color).to eq("#112233")
      expect(Setting.open_shift_bar_left_color).to eq("")
    end

    it "accepts only Sunday or Monday as the first day of the week" do
      patch settings_calendar_url, params: { settings: { first_day_of_week: 2 } }

      expect(flash[:alert]).to be_present
      expect(Setting.first_day_of_week).to eq(0)
    end

    it "keeps earlier values unchanged when a later value is invalid" do
      patch settings_calendar_url, params: { settings: { calendar_layout_style: "span", first_day_of_week: 9 } }

      expect(response).to redirect_to(settings_calendar_path)
      expect(flash[:alert]).to be_present
      expect(Setting.first_day_of_week).to eq(0)
      expect(Setting.calendar_layout_style).to eq("split")
    end
  end
end
