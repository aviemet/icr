# frozen_string_literal: true

require "rails_helper"

# == Schema Information
#
# Table name: client_health_passports
#
#  id                :uuid             not null, primary key
#  adaptive_supports :text
#  adls              :text
#  behavior_supports :text
#  distress_signs    :text
#  reviewed_on       :date
#  risk_flags        :text
#  routines          :text
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  client_id         :uuid             not null
#
# Indexes
#
#  index_client_health_passports_on_client_id  (client_id) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (client_id => clients.id)
#
RSpec.describe Client::HealthPassport do
  it "stores support notes encrypted and reads them back" do
    passport = create(:client_health_passport, distress_signs: "Covers ears", routines: "Walk after lunch")

    raw = described_class.connection.select_one(
      "SELECT distress_signs, routines FROM client_health_passports WHERE id = #{described_class.connection.quote(passport.id)}",
    )

    expect(raw["distress_signs"]).not_to include("Covers ears")
    expect(passport.reload).to have_attributes(distress_signs: "Covers ears", routines: "Walk after lunch")
  end

  it "drops blank new ADL rows and destroys persisted rows cleared to blank" do
    passport = create(:client_health_passport)
    kept = create(:client_health_passport_adl, health_passport: passport, activity: "bathing")
    cleared = create(:client_health_passport_adl, health_passport: passport, activity: "dressing")

    passport.update!(adl_entries_attributes: [
      { id: kept.id, activity: "bathing", assistance_level: "supervision" },
      { id: cleared.id, activity: "dressing", assistance_level: "", equipment: "", notes: "" },
      { activity: "eating", assistance_level: "", equipment: "", notes: "" },
      { activity: "grooming", assistance_level: "", equipment: "", notes: "" },
      { activity: "laundry", assistance_level: "independent" },
    ])

    expect(passport.adl_entries.reload.ordered.pluck(:activity, :assistance_level)).to eq([
      ["bathing", "supervision"],
      ["laundry", "independent"],
    ])
  end
end
