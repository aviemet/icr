# frozen_string_literal: true

require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Clients::HealthPassports" do
  describe "PUT /clients/:client_slug/health_passport" do
    login_user(:admin)

    it "saves support notes, ADL rows and matching tags, returning to the passport section" do
      client = create(:client)
      tag = create(:matching_tag)

      expect {
        put client_health_passport_url(client), params: {
          health_passport: {
            distress_signs: "Rocks and hums",
            routines: "Coffee at 7",
            reviewed_on: "2026-12-01",
            matching_tag_ids: [tag.id],
            adl_entries_attributes: [
              { activity: "bathing", assistance_level: "extensive_assistance", equipment: "Shower chair" },
              { activity: "eating", assistance_level: "", equipment: "", notes: "" },
            ],
          },
        }
      }.to change(Client::HealthPassport, :count).by(1)

      expect(response).to redirect_to(client_url(client, tab: "care", section: "health_passport"))

      passport = client.reload.health_passport
      expect(passport).to have_attributes(distress_signs: "Rocks and hums", routines: "Coffee at 7", reviewed_on: Date.new(2026, 12, 1))
      expect(passport.adl_entries.pluck(:activity, :assistance_level, :equipment)).to eq([["bathing", "extensive_assistance", "Shower chair"]])
      expect(client.matching_tags).to contain_exactly(tag)
    end

    it "keeps an archived tag the client already carries and refuses newly picked archived tags" do
      client = create(:client)
      kept = create(:matching_tag)
      create(:client_matching_tagging, client: client, matching_tag: kept)
      kept.update!(active: false)
      other_archived = create(:matching_tag, :archived)

      put client_health_passport_url(client), params: {
        health_passport: { matching_tag_ids: [kept.id, other_archived.id] },
      }

      expect(client.reload.matching_tags).to contain_exactly(kept)
    end

    it "clears every tag when the list is empty" do
      client = create(:client)
      create(:client_matching_tagging, client: client)

      put client_health_passport_url(client), params: { health_passport: { matching_tag_ids: [], routines: "Walk" } }, as: :json

      expect(client.reload.matching_tags).to be_empty
    end

    it "updates the passport in place on later saves" do
      passport = create(:client_health_passport)
      entry = create(:client_health_passport_adl, health_passport: passport, activity: "dressing")

      put client_health_passport_url(passport.client), params: {
        health_passport: {
          adls: "Updated",
          adl_entries_attributes: [{ id: entry.id, activity: "dressing", assistance_level: "", equipment: "", notes: "" }],
        },
      }

      expect(Client::HealthPassport.where(client: passport.client).count).to eq(1)
      expect(passport.reload.adls).to eq("Updated")
      expect(passport.adl_entries).to be_empty
    end
  end

  describe "authorization" do
    it "forbids an attendant who can show the client but cannot update it" do
      client = create(:client)
      attendant = create(:employee, :employed)
      user = create(:user, person: attendant.person)
      create(:clients_attendant, client: client, attendant: attendant)
      sign_in user

      expect {
        put client_health_passport_url(client), params: { health_passport: { routines: "Walk" } }
      }.not_to change(Client::HealthPassport, :count)

      expect(response).to have_http_status(:redirect).or have_http_status(:forbidden)
    end
  end

  describe "GET /clients/:slug/health_passport" do
    login_user(:admin)

    it "downloads the health passport PDF" do
      passport = create(:client_health_passport)
      create(:client_health_passport_adl, health_passport: passport)
      create(:client_matching_tagging, client: passport.client)

      get health_passport_pdf_client_url(passport.client)

      expect(response).to have_http_status(:ok)
      expect(response.media_type).to eq("application/pdf")
      expect(response.body).to start_with("%PDF")
      expect(ReportRequest.last.definition_snapshot["slug"]).to eq("client-health-passport")
    end

    it "downloads a PDF for a client with no passport yet" do
      client = create(:client)

      get health_passport_pdf_client_url(client)

      expect(response).to have_http_status(:ok)
      expect(response.body).to start_with("%PDF")
    end
  end
end
