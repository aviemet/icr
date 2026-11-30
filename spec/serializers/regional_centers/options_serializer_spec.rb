# frozen_string_literal: true

require "rails_helper"

RSpec.describe RegionalCenters::OptionsSerializer do
  it "includes street and city from the primary address" do
    regional_center = create(:regional_center, name: "East Bay Regional Center")
    create(
      :address,
      contact: regional_center.contact,
      address: "500 Davis Street, Suite 100",
      city: "San Leandro",
    )

    payload = described_class.render(regional_center)

    expect(payload).to include(
      name: "East Bay Regional Center",
      street: "500 Davis Street, Suite 100",
      city: "San Leandro",
    )
  end

  it "omits street and city when the center has no address" do
    regional_center = create(:regional_center)

    payload = described_class.render(regional_center)

    expect(payload[:street]).to be_nil
    expect(payload[:city]).to be_nil
  end
end
