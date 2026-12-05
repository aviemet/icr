require "rails_helper"

RSpec.describe People::SetAdministrator do
  let(:actor) { create(:user, :admin) }

  describe ".call with administrator: true" do
    it "grants administrator to an employee with a login" do
      person = create(:employee, :employed).person
      People::Invite.call(invited_by: actor, person: person, email: "grant.ok@example.com")
      cache_key = "user_permissions/#{person.user.id}"
      Rails.cache.write(cache_key, { "stale" => true })

      result = described_class.call(person: person.reload, actor: actor, administrator: true)

      expect(result).to be_success
      expect(person.user).to have_role(:admin)
      expect(Rails.cache.read(cache_key)).to be_nil
    end

    it "rejects a person without an employee record" do
      person = create(:person)
      People::Invite.call(invited_by: actor, person: person, email: "not.employee@example.com")

      result = described_class.call(person: person.reload, actor: actor, administrator: true)

      expect(result).not_to be_success
      expect(person.user).not_to have_role(:admin)
    end

    it "rejects an employee without a login" do
      person = create(:employee, :employed).person

      result = described_class.call(person: person, actor: actor, administrator: true)

      expect(result).not_to be_success
      expect(person.reload.user).to be_nil
    end
  end

  describe ".call with administrator: false" do
    it "removes administrator from another administrator" do
      person = create(:employee, :employed).person
      People::Invite.call(invited_by: actor, person: person, email: "revoke.other@example.com")
      described_class.call(person: person.reload, actor: actor, administrator: true)
      cache_key = "user_permissions/#{person.user.id}"
      Rails.cache.write(cache_key, { "stale" => true })

      result = described_class.call(person: person.reload, actor: actor, administrator: false)

      expect(result).to be_success
      expect(person.user).not_to have_role(:admin)
      expect(Rails.cache.read(cache_key)).to be_nil
    end

    it "blocks removing the actor's own administrator access" do
      person = create(:employee, :employed).person
      People::Invite.call(invited_by: actor, person: person, email: "revoke.self@example.com")
      described_class.call(person: person.reload, actor: actor, administrator: true)

      result = described_class.call(person: person.reload, actor: person.user, administrator: false)

      expect(result).not_to be_success
      expect(person.user).to have_role(:admin)
    end
  end
end
