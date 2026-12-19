# frozen_string_literal: true

require "rails_helper"

# == Schema Information
#
# Table name: client_health_passport_adls
#
#  id                 :uuid             not null, primary key
#  activity           :string           not null
#  assistance_level   :string
#  equipment          :text
#  notes              :text
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  health_passport_id :uuid             not null
#
# Indexes
#
#  index_client_health_passport_adls_on_health_passport_id     (health_passport_id)
#  index_client_health_passport_adls_on_passport_and_activity  (health_passport_id,activity) UNIQUE
#
# Foreign Keys
#
#  fk_rails_...  (health_passport_id => client_health_passports.id) ON DELETE => cascade
#
RSpec.describe Client::HealthPassportAdl do
  def typescript_constant(file, name)
    source = Rails.root.join("app/frontend/types", file).read
    body = source[/export const #{name} = \[(.*?)\] as const/m, 1]
    body.scan(/"([a-z_]+)"/).flatten
  end

  it "keeps the frontend activity and level lists in lockstep with the model" do
    expect(typescript_constant("HealthPassportActivity.ts", "HEALTH_PASSPORT_ADL_ACTIVITIES")).to eq(described_class::ADL_ACTIVITIES)
    expect(typescript_constant("HealthPassportActivity.ts", "HEALTH_PASSPORT_IADL_ACTIVITIES")).to eq(described_class::IADL_ACTIVITIES)
    expect(typescript_constant("HealthPassportAssistanceLevel.ts", "HEALTH_PASSPORT_ASSISTANCE_LEVELS")).to eq(described_class::ASSISTANCE_LEVELS)
  end

  it "accepts only known activities and assistance levels" do
    expect(build(:client_health_passport_adl, activity: "juggling")).not_to be_valid
    expect(build(:client_health_passport_adl, assistance_level: "mostly")).not_to be_valid
    expect(build(:client_health_passport_adl, assistance_level: nil)).to be_valid
  end

  it "allows one row per activity on a passport" do
    existing = create(:client_health_passport_adl, activity: "eating")

    duplicate = build(:client_health_passport_adl, health_passport: existing.health_passport, activity: "eating")

    expect(duplicate).not_to be_valid
  end

  it "encrypts equipment and notes" do
    entry = create(:client_health_passport_adl, equipment: "Gait belt", notes: "Two-person assist")

    raw = described_class.connection.select_one(
      "SELECT equipment, notes FROM client_health_passport_adls WHERE id = #{described_class.connection.quote(entry.id)}",
    )

    expect(raw["equipment"]).not_to include("Gait belt")
    expect(entry.reload).to have_attributes(equipment: "Gait belt", notes: "Two-person assist")
  end
end
