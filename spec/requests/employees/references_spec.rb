require "rails_helper"
require_relative "../../support/devise"

RSpec.describe "Employees::References" do
  login_user(:admin)

  it "creates a professional reference for an applicant" do
    employee = create(:employee)

    expect {
      post employee_references_url(employee), params: {
        reference: {
          relationship: "Former supervisor",
          priority: 1,
          notes: "Worked together 3 years",
          person_attributes: {
            first_name: "Pat",
            last_name: "Reference",
            contact_attributes: {
              phones_attributes: [{ number: "555-0100", name: "Mobile" }],
            },
          },
        },
      }
    }.to change(Employee::Reference, :count).by(1)

    expect(response).to redirect_to(applicant_url(employee, tab: "contacts"))
    reference = Employee::Reference.last
    expect(reference.name).to eq("Pat Reference")
    expect(reference.person.user).to be_nil
  end
end
