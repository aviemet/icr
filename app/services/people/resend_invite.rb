# frozen_string_literal: true

class People::ResendInvite
  Result = Struct.new(:user, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end
  end

  def self.call(**)
    new(**).call
  end

  def initialize(person:, invited_by:)
    @person = person
    @invited_by = invited_by
  end

  def call
    user = person.user
    return Result.new(user: nil, errors: ["Person has no login invitation"]) if user.blank?
    return Result.new(user: user, errors: ["Invitation is not pending"]) unless user.invitation_pending?

    user.invite!(invited_by)
    if user.errors.any?
      Result.new(user: user, errors: user.errors.full_messages)
    else
      Result.new(user: user, errors: [])
    end
  end

  private

  attr_reader :person, :invited_by
end
