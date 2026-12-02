require "rails_helper"

RSpec.describe People::Invite do
  let(:admin) { create(:user, :admin) }

  describe ".call" do
    it "creates an administrator person with a pending invitation" do
      result = described_class.call(
        invited_by: admin,
        email: "admin.invite@example.com",
        first_name: "Ada",
        last_name: "Admin",
      )

      expect(result).to be_success
      expect(result.person.user).to eq(result.user)
      expect(result.user).to be_invitation_pending
      expect(result.user).to have_role(:admin)
      expect(result.person.employee).to be_nil
      expect(result.person.agency_role).to eq("Administrator")
    end

    it "stores the invited email on the person's contact" do
      result = described_class.call(
        invited_by: admin,
        email: "Contact.Me@example.com",
        first_name: "Cora",
        last_name: "Contact",
      )

      expect(result.person.contact.emails.pluck(:email)).to eq(["contact.me@example.com"])
    end

    it "invites an existing employee without choosing account type" do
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
      expect(person.employee).to eq(employee)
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
          account_type: "administrator",
        )
        expect(result).not_to be_success
      }.not_to(change { [User.count, ActionMailer::Base.deliveries.count] })
    end
  end
end
