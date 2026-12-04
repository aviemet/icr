require "rails_helper"

RSpec.describe People::Invite do
  let(:admin) { create(:user, :admin) }

  describe ".call" do
    it "invites an existing employee with a pending login and no role" do
      employee = create(:employee)
      person = employee.person

      result = described_class.call(
        invited_by: admin,
        person: person,
        email: "existing.employee@example.com",
      )

      expect(result).to be_success
      expect(person.reload.user).to eq(result.user)
      expect(result.user.reload).to be_invitation_pending
      expect(result.user).not_to have_role(:admin)
      expect(person.employee).to eq(employee)
    end

    it "stores the invited email on the person's contact" do
      person = create(:person)

      result = described_class.call(
        invited_by: admin,
        person: person,
        email: "Contact.Me@example.com",
      )

      expect(result).to be_success
      expect(person.reload.contact.emails.pluck(:email)).to eq(["contact.me@example.com"])
    end

    it "rejects a call without a person and creates no user" do
      result = described_class.call(
        invited_by: admin,
        person: nil,
        email: "no.person@example.com",
      )

      expect(result).not_to be_success
      expect(User.exists?(email: "no.person@example.com")).to be(false)
    end

    it "rejects an email already linked to a different person and sends nothing" do
      owner = create(:user, email: "taken.owner@example.com")
      person = create(:person)
      inviter = admin

      expect {
        result = described_class.call(
          invited_by: inviter,
          person: person,
          email: owner.email,
        )
        expect(result).not_to be_success
      }.not_to(change { [User.count, ActionMailer::Base.deliveries.count] })
    end
  end
end
