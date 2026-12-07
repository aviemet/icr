require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Settings::EventCategories", type: :request do
  login_user(:admin)

  let(:calendar_type) { "Calendar::Event" }
  let(:day_program) { Category.type(calendar_type).find_by!(name: "Day Program") }
  let(:other) { Category.type(calendar_type).find_by!(name: "Other") }

  describe "GET /settings/calendar/event_categories" do
    it "lists the calendar event categories other than Shift, archived ones included" do
      archived = create(:category, categorizable_type: calendar_type, active: false)
      create(:category, categorizable_type: "Vendor")

      get settings_event_categories_url

      expect(response).to be_successful
      expect_inertia.to render_component "Settings/Calendar/EventCategories"

      categories = inertia.props[:categories]
      expected = Category.type(calendar_type).where.not(name: "Shift")
      expect(categories.pluck(:slug)).to match_array(expected.pluck(:slug))
      expect(categories).to include(
        a_hash_including(slug: day_program.slug, counts_toward_coverage: true, active: true),
        a_hash_including(slug: archived.slug, active: false),
      )
    end
  end

  describe "POST /settings/calendar/event_categories" do
    it "creates a custom calendar event category regardless of submitted type or system flag" do
      expect {
        post settings_event_categories_url, params: {
          category: { name: "Respite Day", counts_toward_coverage: true, categorizable_type: "Vendor", system: true },
        }
      }.to change(Category, :count).by(1)

      created = Category.find_by!(name: "Respite Day")
      expect(response).to redirect_to(settings_event_categories_path)
      expect(created.categorizable_type).to eq(calendar_type)
      expect(created.system).to be(false)
      expect(created.counts_toward_coverage).to be(true)
    end
  end

  describe "PATCH /settings/calendar/event_categories/:slug" do
    it "toggles whether a system category counts toward coverage" do
      patch settings_event_category_url(other.slug), params: { category: { counts_toward_coverage: true } }

      expect(response).to redirect_to(settings_event_categories_path)
      expect(flash[:alert]).to be_nil
      expect(other.reload.counts_toward_coverage).to be(true)
    end

    it "ignores renames and archiving of a system category" do
      patch settings_event_category_url(other.slug), params: { category: { name: "Renamed", active: false } }

      expect(other.reload.name).to eq("Other")
      expect(other.active).to be(true)
    end

    it "renames and restores a custom category" do
      category = create(:category, categorizable_type: calendar_type, name: "Before", active: false)

      patch settings_event_category_url(category.slug), params: { category: { name: "After", active: true } }

      expect(category.reload.name).to eq("After")
      expect(category.active).to be(true)
    end

    it "does not reach the Shift category" do
      shift_category = Category.type(calendar_type).find_by!(name: "Shift")

      patch settings_event_category_url(shift_category.slug), params: { category: { counts_toward_coverage: true } }

      expect(response).to have_http_status(:not_found)
    end
  end

  describe "DELETE /settings/calendar/event_categories/:slug" do
    it "deletes a category no event uses" do
      category = create(:category, categorizable_type: calendar_type)

      expect { delete settings_event_category_url(category.slug) }.to change(Category, :count).by(-1)
      expect(response).to redirect_to(settings_event_categories_path)
    end

    it "archives a category that events use and leaves the events on it" do
      category = create(:category, categorizable_type: calendar_type)
      event = create(:calendar_event, category_id: category.id)

      expect { delete settings_event_category_url(category.slug) }.not_to change(Category, :count)

      expect(response).to redirect_to(settings_event_categories_path)
      expect(flash[:alert]).to be_nil
      expect(category.reload.active).to be(false)
      expect(event.reload.category_id).to eq(category.id)
    end

    it "refuses to remove a system category" do
      expect { delete settings_event_category_url(other.slug) }.not_to change(Category, :count)

      expect(flash[:alert]).to be_present
      expect(other.reload.active).to be(true)
    end
  end

  describe "authorization" do
    it "keeps event categories away from employees without settings access" do
      sign_in create(:user, person: create(:employee, :employed).person)

      expect {
        post settings_event_categories_url, params: { category: { name: "Sneaky" } }
      }.not_to change(Category, :count)
    end
  end
end
