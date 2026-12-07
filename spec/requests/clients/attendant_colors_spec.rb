require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Clients::AttendantColors", type: :request do
  describe "PATCH /update" do
    it "turns custom colors on, seeds attendants and redirects to the attendants section" do
      sign_in create(:user, :admin)
      client = create(:client)
      assignment = create(:clients_attendant, client: client)

      patch client_attendant_colors_url(client), params: { custom_attendant_colors: true }

      expect(response).to redirect_to(client_url(client, tab: "care", section: "attendants"))
      client.reload
      expect(client.custom_attendant_colors?).to be(true)
      expect(client.color_for("employees", assignment.attendant_id)).to eq(assignment.attendant.color)
    end

    it "turns custom colors off" do
      sign_in create(:user, :admin)
      client = create(:client)
      client.update_custom_attendant_colors!(true)

      patch client_attendant_colors_url(client), params: { custom_attendant_colors: false }

      expect(client.reload.custom_attendant_colors?).to be(false)
    end

    it "rejects a user without client update access" do
      sign_in create(:user, person: create(:employee, :employed).person)
      client = create(:client)

      patch client_attendant_colors_url(client), params: { custom_attendant_colors: true }

      expect(response).to have_http_status(:not_found)
      expect(client.reload.custom_attendant_colors?).to be(false)
    end
  end
end
