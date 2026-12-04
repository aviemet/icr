# frozen_string_literal: true

class People::Invite
  class InviteFailed < StandardError; end

  Result = Struct.new(:person, :user, :errors, keyword_init: true) do
    def success?
      errors.blank?
    end
  end

  def self.call(**)
    new(**).call
  end

  def initialize(invited_by:, email:, person:)
    @invited_by = invited_by
    @email = email.to_s.strip.downcase
    @person = person
  end

  def call
    problem = validation_problem
    return failure([problem]) if problem

    ActiveRecord::Base.transaction do
      invited_user = invite_user!
      raise InviteFailed, invited_user.errors.full_messages.to_sentence if invited_user.errors.any?

      person.update!(user: invited_user)
      person.contact.ensure_email!(email)
      Result.new(person: person, user: invited_user, errors: [])
    end
  rescue InviteFailed => e
    failure([e.message])
  rescue ActiveRecord::RecordInvalid => e
    failure(e.record.errors.full_messages)
  end

  private

  attr_reader :invited_by, :email, :person

  def validation_problem
    return "Person is required" if person.blank?
    return "Email is required" if email.blank?
    return "Person already has a login" if person.user.present? && !person.user.invitation_pending?
    return "Email already linked to another person" if email_linked_to_other_person?

    nil
  end

  def email_linked_to_other_person?
    owner = User.find_by(email: email)
    owner.present? && owner.person != person
  end

  def invite_user!
    User.invite!({ email: email }, invited_by)
  end

  def failure(messages)
    Result.new(person: person, user: nil, errors: Array(messages))
  end
end
