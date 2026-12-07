require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Api::Categories", type: :request do
  login_user(:admin)

  describe "GET /options" do
    it "returns all categories for the requested type" do
      category_type = "Contact::Email"
      create_list(:category, 2, categorizable_type: category_type)

      other_type = (Category::CATEGORIZABLE_TYPES - [category_type]).first || category_type
      create_list(:category, 3, categorizable_type: other_type)

      categories = Category.type(category_type)
      categories_count = categories.count

      get api_category_options_url(category_type)
      expect(response).to be_successful

      json = response.parsed_body
      expect(json.size).to eq(categories_count)
      expect(json.pluck("slug")).to match_array(categories.pluck(:slug))
    end

    it "omits archived categories unless the caller asks to include one" do
      category_type = "Calendar::Event"
      archived = create(:category, categorizable_type: category_type, active: false)
      live = create(:category, categorizable_type: category_type)

      get api_category_options_url(category_type)
      slugs = response.parsed_body.pluck("slug")
      expect(slugs).to include(live.slug)
      expect(slugs).not_to include(archived.slug)

      get api_category_options_url(category_type), params: { include: archived.slug }
      slugs = response.parsed_body.pluck("slug")
      expect(slugs).to include(live.slug, archived.slug)
    end

    it "allows a signed-in employee to load options" do
      sign_in create(:user, person: create(:employee, :employed).person)

      get api_category_options_url("Contact::Email")

      expect(response).to have_http_status(:ok)
    end
  end

  describe "mutations" do
    let(:category_type) { "Contact::Email" }

    it "creates a category and returns it" do
      expect {
        post api_categories_url, params: { category: { name: "Billing", categorizable_type: category_type } }
      }.to change(Category, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response.parsed_body).to include("name" => "Billing")
    end

    it "returns validation errors for an unknown categorizable type" do
      expect {
        post api_categories_url, params: { category: { name: "Billing", categorizable_type: "Bogus" } }
      }.not_to change(Category, :count)

      expect(response).to have_http_status(:unprocessable_content)
      expect(response.parsed_body["errors"]).to have_key("categorizable_type")
    end

    it "renames a category by slug" do
      category = create(:category, categorizable_type: category_type, name: "Before")

      patch api_category_url(category.slug), params: { category: { name: "After" } }

      expect(response).to have_http_status(:ok)
      expect(category.reload.name).to eq("After")
    end

    it "destroys a category" do
      category = create(:category, categorizable_type: category_type)

      expect { delete api_category_url(category.slug) }.to change(Category, :count).by(-1)
      expect(response).to have_http_status(:no_content)
    end

    it "reports unprocessable when the category is protected" do
      category = create(:category, categorizable_type: category_type)
      category.update_columns(system: true) # rubocop:disable Rails/SkipsModelValidations

      expect { delete api_category_url(category.slug) }.not_to change(Category, :count)
      expect(response).to have_http_status(:unprocessable_content)
    end

    it "rejects category mutations for an employee without settings access" do
      sign_in create(:user, person: create(:employee, :employed).person)

      expect {
        post api_categories_url, params: { category: { name: "Billing", categorizable_type: category_type } }
      }.not_to change(Category, :count)

      expect(response).to have_http_status(:redirect)
    end
  end
end
