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
    end

    it "persists every submitted setting" do
      patch settings_calendar_url, params: { settings: { first_day_of_week: 1, calendar_split_events_show_original_times: true } }

      expect(response).to redirect_to(settings_calendar_path)
      expect(Setting.first_day_of_week).to eq(1)
      expect(Setting.calendar_split_events_show_original_times).to be(true)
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

  describe "coverage categories" do
    let(:day_program) { Category.type("Calendar::Event").find_by!(name: "Day Program") }
    let(:other) { Category.type("Calendar::Event").find_by!(name: "Other") }

    it "lists calendar event categories other than Shift with their coverage flag" do
      get settings_calendar_url

      categories = inertia.props[:coverage_categories]
      expect(categories).to include(
        a_hash_including(slug: day_program.slug, counts_toward_coverage: true),
        a_hash_including(slug: other.slug, counts_toward_coverage: false),
      )
      expect(categories.pluck(:name)).not_to include("Shift")
    end

    it "toggles whether a category counts toward coverage" do
      patch settings_calendar_coverage_category_url(other.slug), params: { category: { counts_toward_coverage: true } }

      expect(response).to redirect_to(settings_calendar_path)
      expect(flash[:alert]).to be_nil
      expect(other.reload.counts_toward_coverage).to be(true)
    end
  end
end
